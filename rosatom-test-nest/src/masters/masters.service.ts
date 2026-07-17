import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { ErrorLogService } from '../error-log/error-log.service';
import { CreateMasterDto } from './dto/create-master.dto';
import { UpdateMasterDto } from './dto/update-master.dto';
import { CreateDetailDto } from './dto/create-detail.dto';
import { UpdateDetailDto } from './dto/update-detail.dto';
import { Master } from './entities/master.entity';
import { Detail } from './entities/detail.entity';

const MYSQL_DUP_ENTRY_ERRNO = 1062;

@Injectable()
export class MastersService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly errorLog: ErrorLogService,
  ) {}

  findAll(): Promise<Master[]> {
    return this.dataSource.getRepository(Master).find({
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Master> {
    const master = await this.dataSource.getRepository(Master).findOne({
      where: { id },
      relations: { details: true },
      order: { details: { id: 'ASC' } },
    });
    if (!master) {
      throw new NotFoundException(`Master ${id} not found`);
    }
    return master;
  }

  async create(dto: CreateMasterDto): Promise<Master> {
    return this.runInTransaction(
      async (manager) => {
        await this.assertMasterNumberUnique(manager, dto.number);
        const master = manager.create(Master, {
          number: dto.number,
          date: dto.date,
          note: dto.note ?? null,
          amount: 0,
        });
        return manager.save(master);
      },
      {
        code: 'MASTER_NUMBER_NOT_UNIQUE',
        context: 'MastersService.create',
        userMessage: `Документ с номером «${dto.number}» уже существует`,
        details: { number: dto.number },
      },
    );
  }

  async update(id: number, dto: UpdateMasterDto): Promise<Master> {
    return this.runInTransaction(
      async (manager) => {
        const master = await manager.findOne(Master, { where: { id } });
        if (!master) {
          throw new NotFoundException(`Master ${id} not found`);
        }
        if (dto.number !== undefined && dto.number !== master.number) {
          await this.assertMasterNumberUnique(manager, dto.number, id);
          master.number = dto.number;
        }
        if (dto.date !== undefined) {
          master.date = dto.date;
        }
        if (dto.note !== undefined) {
          master.note = dto.note ?? null;
        }
        await manager.save(master);
        return this.loadWithSpecs(manager, id);
      },
      {
        code: 'MASTER_NUMBER_NOT_UNIQUE',
        context: 'MastersService.update',
        userMessage: `Документ с номером «${dto.number}» уже существует`,
        details: { id, number: dto.number },
      },
    );
  }

  async remove(id: number): Promise<void> {
    const result = await this.dataSource.getRepository(Master).delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Master ${id} not found`);
    }
  }

  async findDetails(masterId: number): Promise<Detail[]> {
    await this.ensureMasterExists(masterId);
    return this.dataSource.getRepository(Detail).find({
      where: { masterId },
      order: { id: 'ASC' },
    });
  }

  async addDetail(masterId: number, dto: CreateDetailDto): Promise<Master> {
    return this.runInTransaction(
      async (manager) => {
        const master = await manager.findOne(Master, {
          where: { id: masterId },
        });
        if (!master) {
          throw new NotFoundException(`Master ${masterId} not found`);
        }
        await this.assertDetailNameUnique(manager, masterId, dto.name);
        const spec = manager.create(Detail, {
          masterId,
          name: dto.name,
          amount: dto.amount,
        });
        await manager.save(spec);
        await this.recalculateAmount(manager, masterId);
        return this.loadWithSpecs(manager, masterId);
      },
      {
        code: 'SPECIFICATION_NAME_NOT_UNIQUE',
        context: 'MastersService.addDetail',
        userMessage: `Спецификация «${dto.name}» уже есть в этом документе`,
        details: { masterId, name: dto.name },
      },
    );
  }

  async updateDetail(
    masterId: number,
    specId: number,
    dto: UpdateDetailDto,
  ): Promise<Master> {
    return this.runInTransaction(
      async (manager) => {
        const spec = await manager.findOne(Detail, {
          where: { id: specId, masterId },
        });
        if (!spec) {
          throw new NotFoundException(
            `Detail ${specId} not found in master ${masterId}`,
          );
        }
        if (dto.name !== undefined && dto.name !== spec.name) {
          await this.assertDetailNameUnique(
            manager,
            masterId,
            dto.name,
            specId,
          );
          spec.name = dto.name;
        }
        if (dto.amount !== undefined) {
          spec.amount = dto.amount;
        }
        await manager.save(spec);
        await this.recalculateAmount(manager, masterId);
        return this.loadWithSpecs(manager, masterId);
      },
      {
        code: 'SPECIFICATION_NAME_NOT_UNIQUE',
        context: 'MastersService.updateDetail',
        userMessage: `Спецификация «${dto.name}» уже есть в этом документе`,
        details: { masterId, specId, name: dto.name },
      },
    );
  }

  async removeDetail(masterId: number, specId: number): Promise<Master> {
    return this.dataSource.transaction(async (manager) => {
      const spec = await manager.findOne(Detail, {
        where: { id: specId, masterId },
      });
      if (!spec) {
        throw new NotFoundException(
          `Detail ${specId} not found in master ${masterId}`,
        );
      }
      await manager.remove(spec);
      await this.recalculateAmount(manager, masterId);
      return this.loadWithSpecs(manager, masterId);
    });
  }

  private async recalculateAmount(
    manager: EntityManager,
    masterId: number,
  ): Promise<void> {
    const raw = await manager
      .createQueryBuilder(Detail, 'spec')
      .select('COALESCE(SUM(spec.amount), 0)', 'sum')
      .where('spec.master_id = :masterId', { masterId })
      .getRawOne<{ sum: string }>();

    await manager.update(Master, masterId, {
      amount: parseFloat(raw?.sum ?? '0'),
    });
  }

  private async assertMasterNumberUnique(
    manager: EntityManager,
    number: string,
    excludeId?: number,
  ): Promise<void> {
    const qb = manager
      .createQueryBuilder(Master, 'doc')
      .where('doc.number = :number', { number });
    if (excludeId !== undefined) {
      qb.andWhere('doc.id <> :excludeId', { excludeId });
    }
    const existing = await qb.getExists();
    if (existing) {
      throw new ConflictException(
        `Документ с номером «${number}» уже существует`,
      );
    }
  }

  private async assertDetailNameUnique(
    manager: EntityManager,
    masterId: number,
    name: string,
    excludeId?: number,
  ): Promise<void> {
    const qb = manager
      .createQueryBuilder(Detail, 'spec')
      .where('spec.master_id = :masterId', { masterId })
      .andWhere('spec.name = :name', { name });
    if (excludeId !== undefined) {
      qb.andWhere('spec.id <> :excludeId', { excludeId });
    }
    const existing = await qb.getExists();
    if (existing) {
      throw new ConflictException(
        `Спецификация «${name}» уже есть в этом документе`,
      );
    }
  }

  private async loadWithSpecs(
    manager: EntityManager,
    masterId: number,
  ): Promise<Master> {
    const master = await manager.findOne(Master, {
      where: { id: masterId },
      relations: { details: true },
      order: { details: { id: 'ASC' } },
    });
    if (!master) {
      throw new NotFoundException(`Master ${masterId} not found`);
    }
    return master;
  }

  private async ensureMasterExists(masterId: number): Promise<void> {
    const exists = await this.dataSource
      .getRepository(Master)
      .existsBy({ id: masterId });
    if (!exists) {
      throw new NotFoundException(`Master ${masterId} not found`);
    }
  }

  private async runInTransaction<T>(
    work: (manager: EntityManager) => Promise<T>,
    onConflict: {
      code: string;
      context: string;
      userMessage: string;
      details?: Record<string, unknown>;
    },
  ): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const result = await work(queryRunner.manager);
      await queryRunner.commitTransaction();
      return result;
    } catch (err) {
      await queryRunner.rollbackTransaction();

      const isConflict =
        err instanceof ConflictException || this.isUniqueViolation(err);

      if (isConflict) {
        await this.errorLog.log({
          code: onConflict.code,
          message: onConflict.userMessage,
          context: onConflict.context,
          details: {
            ...onConflict.details,
            dbError: this.isUniqueViolation(err),
          },
        });
        throw new ConflictException(onConflict.userMessage);
      }
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private isUniqueViolation(err: unknown): boolean {
    if (!(err instanceof QueryFailedError)) {
      return false;
    }
    const driverError = (
      err as QueryFailedError & {
        driverError?: { errno?: number; code?: string };
      }
    ).driverError;
    return (
      driverError?.errno === MYSQL_DUP_ENTRY_ERRNO ||
      driverError?.code === 'ER_DUP_ENTRY'
    );
  }
}
