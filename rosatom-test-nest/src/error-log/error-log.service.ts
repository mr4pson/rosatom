import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ErrorLog } from './entities/error-log.entity';

export interface LogErrorInput {
  code: string;
  message: string;
  context?: string;
  details?: Record<string, unknown>;
}

@Injectable()
export class ErrorLogService {
  private readonly logger = new Logger(ErrorLogService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async log(input: LogErrorInput): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const repo = queryRunner.manager.getRepository(ErrorLog);
      const entity = repo.create({
        code: input.code,
        message: input.message,
        context: input.context ?? null,
        details: input.details ?? null,
      });
      await repo.save(entity);
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      this.logger.error(
        `Failed to persist error log [${input.code}]: ${String(err)}`,
      );
    } finally {
      await queryRunner.release();
    }
  }
}
