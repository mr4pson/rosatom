import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { buildTypeOrmOptions } from './typeorm.config';

dotenv.config();

const dataSource = new DataSource(buildTypeOrmOptions());
export default dataSource;
