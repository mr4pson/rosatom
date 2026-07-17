import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ErrorLogModule } from '../error-log/error-log.module';
import { MastersController } from './masters.controller';
import { MastersService } from './masters.service';
import { Master } from './entities/master.entity';
import { Detail } from './entities/detail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Master, Detail]), ErrorLogModule],
  controllers: [MastersController],
  providers: [MastersService],
})
export class MastersModule {}
