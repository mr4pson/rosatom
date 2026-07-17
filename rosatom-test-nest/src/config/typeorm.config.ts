import { DataSourceOptions } from 'typeorm';
import { Master } from '../masters/entities/master.entity';
import { Detail } from '../masters/entities/detail.entity';
import { ErrorLog } from '../error-log/entities/error-log.entity';

export function buildTypeOrmOptions(): DataSourceOptions {
  return {
    type: 'mysql',
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '3306', 10),
    username: process.env.DB_USERNAME ?? 'root',
    password: process.env.DB_PASSWORD ?? 'root',
    database: process.env.DB_DATABASE ?? 'master',
    charset: 'utf8mb4',
    migrationsRun: true,
    entities: [Master, Detail, ErrorLog],
    migrations: [__dirname + '/../migrations/*.{ts,js}'],
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
  };
}
