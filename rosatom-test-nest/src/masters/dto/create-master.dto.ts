import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateMasterDto {
  @ApiProperty({ description: 'Unique master number', example: 'DOC-001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  number: string;

  @ApiProperty({
    description: 'Master date (ISO, YYYY-MM-DD)',
    example: '2026-07-12',
  })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({
    description: 'Free-text note',
    example: 'Payment for July',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
