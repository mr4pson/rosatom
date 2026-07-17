import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { buildTypeOrmOptions } from './config/typeorm.config';
import { MastersModule } from './masters/masters.module';
import { ErrorLogModule } from './error-log/error-log.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: () => buildTypeOrmOptions(),
    }),
    MastersModule,
    ErrorLogModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
