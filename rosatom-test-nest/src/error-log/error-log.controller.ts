import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ErrorLog } from './entities/error-log.entity';

@ApiTags('error-logs')
@Controller('error-logs')
export class ErrorLogController {
  constructor(
    @InjectRepository(ErrorLog)
    private readonly repo: Repository<ErrorLog>,
  ) {}

  @Get()
  @ApiOperation({
    operationId: 'listErrorLogs',
    summary: 'List logged errors (most recent first)',
  })
  @ApiOkResponse({ type: ErrorLog, isArray: true })
  findAll(@Query('limit') limit = '100'): Promise<ErrorLog[]> {
    const take = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 500);
    return this.repo.find({ order: { createdAt: 'DESC' }, take });
  }
}
