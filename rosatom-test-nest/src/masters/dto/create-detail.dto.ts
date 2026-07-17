import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateDetailDto {
  @ApiProperty({
    description: 'Detail name (unique within a master)',
    example: 'Item A',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: 'Line amount', example: 1500.5 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;
}
