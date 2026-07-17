import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { DateOnlyTransformer } from '../../common/date-only.transformer';
import { NumericTransformer } from '../../common/numeric.transformer';
import { Detail } from './detail.entity';

@Entity('masters')
export class Master {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'DOC-001', description: 'Unique master number' })
  @Index('UQ_masters_number', { unique: true })
  @Column({ type: 'varchar', length: 64 })
  number: string;

  @ApiProperty({
    example: '2026-07-12',
    description: 'Master date (YYYY-MM-DD)',
  })
  @Column({ type: 'date', transformer: new DateOnlyTransformer() })
  date: string;

  @ApiProperty({
    example: 3000.5,
    description: 'Read-only total = SUM(details.amount)',
  })
  @Column({
    type: 'decimal',
    precision: 14,
    scale: 2,
    default: 0,
    transformer: new NumericTransformer(),
  })
  amount: number;

  @ApiProperty({ example: 'Payment for July', nullable: true, required: false })
  @Column({ type: 'varchar', length: 1000, nullable: true })
  note: string | null;

  @ApiProperty({ type: () => Detail, isArray: true, required: false })
  @OneToMany(() => Detail, (spec) => spec.Master, {
    cascade: false,
  })
  details: Detail[];

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
