import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { NumericTransformer } from '../../common/numeric.transformer';
import { Master } from './master.entity';

@Entity('details')
@Index('UQ_details_master_name', ['masterId', 'name'], {
  unique: true,
})
export class Detail {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Item A', description: 'Unique within a Master' })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ example: 1500.5 })
  @Column({
    type: 'decimal',
    precision: 14,
    scale: 2,
    transformer: new NumericTransformer(),
  })
  amount: number;

  @ApiProperty({ example: 1 })
  @Column({ name: 'master_id' })
  masterId: number;

  @ManyToOne(() => Master, (Master) => Master.details, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'master_id' })
  Master: Master;
}
