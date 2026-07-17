import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { MastersService } from './masters.service';
import { CreateMasterDto } from './dto/create-master.dto';
import { UpdateMasterDto } from './dto/update-master.dto';
import { CreateDetailDto } from './dto/create-detail.dto';
import { UpdateDetailDto } from './dto/update-detail.dto';
import { Master } from './entities/master.entity';
import { Detail } from './entities/detail.entity';

@ApiTags('masters')
@Controller('masters')
export class MastersController {
  constructor(private readonly mastersService: MastersService) {}

  @Get()
  @ApiOperation({ operationId: 'listMasters', summary: 'List all masters' })
  @ApiOkResponse({ type: Master, isArray: true })
  findAll(): Promise<Master[]> {
    return this.mastersService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    operationId: 'getMaster',
    summary: 'Get one master with its details',
  })
  @ApiOkResponse({ type: Master })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Master> {
    return this.mastersService.findOne(id);
  }

  @Post()
  @ApiOperation({
    operationId: 'createMaster',
    summary: 'Create a master (amount starts at 0)',
  })
  @ApiCreatedResponse({ type: Master })
  @ApiConflictResponse({ description: 'Master number is not unique' })
  create(@Body() dto: CreateMasterDto): Promise<Master> {
    return this.mastersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({
    operationId: 'updateMaster',
    summary: 'Update a master (amount is not editable)',
  })
  @ApiOkResponse({ type: Master })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'Master number is not unique' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMasterDto,
  ): Promise<Master> {
    return this.mastersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    operationId: 'deleteMaster',
    summary: 'Delete a master with its details',
  })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.mastersService.remove(id);
  }

  @Get(':id/details')
  @ApiOperation({
    operationId: 'listdetails',
    summary: 'List details of a master',
  })
  @ApiOkResponse({ type: Detail, isArray: true })
  @ApiNotFoundResponse()
  finddetails(@Param('id', ParseIntPipe) id: number): Promise<Detail[]> {
    return this.mastersService.findDetails(id);
  }

  @Post(':id/details')
  @ApiOperation({
    operationId: 'addDetail',
    summary: 'Add a detail; master amount is recalculated',
  })
  @ApiCreatedResponse({ type: Master })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'Detail name is not unique' })
  addDetail(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateDetailDto,
  ): Promise<Master> {
    return this.mastersService.addDetail(id, dto);
  }

  @Patch(':id/details/:specId')
  @ApiOperation({
    operationId: 'updateDetail',
    summary: 'Update a detail; master amount is recalculated',
  })
  @ApiOkResponse({ type: Master })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'Detail name is not unique' })
  updateDetail(
    @Param('id', ParseIntPipe) id: number,
    @Param('specId', ParseIntPipe) specId: number,
    @Body() dto: UpdateDetailDto,
  ): Promise<Master> {
    return this.mastersService.updateDetail(id, specId, dto);
  }

  @Delete(':id/details/:specId')
  @ApiOperation({
    operationId: 'deleteDetail',
    summary: 'Delete a detail; master amount is recalculated',
  })
  @ApiOkResponse({ type: Master })
  @ApiNotFoundResponse()
  removeDetail(
    @Param('id', ParseIntPipe) id: number,
    @Param('specId', ParseIntPipe) specId: number,
  ): Promise<Master> {
    return this.mastersService.removeDetail(id, specId);
  }
}
