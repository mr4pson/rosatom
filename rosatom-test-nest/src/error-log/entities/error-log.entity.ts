import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('error_logs')
export class ErrorLog {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'MASTER_NUMBER_NOT_UNIQUE' })
  @Column({ type: 'varchar', length: 128 })
  code: string;

  @ApiProperty({ example: 'Документ с номером «DOC-001» уже существует' })
  @Column({ type: 'varchar', length: 1000 })
  message: string;

  @ApiProperty({
    example: 'MastersService.create',
    nullable: true,
    required: false,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  context: string | null;

  @ApiProperty({
    type: 'object',
    additionalProperties: true,
    nullable: true,
  })
  @Column({ type: 'json', nullable: true })
  details: Record<string, unknown> | null;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
