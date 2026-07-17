import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());

  app.enableCors({
    origin: corsOrigin && corsOrigin.length ? corsOrigin : true,
  });

  setupSwagger(app);

  const port = process.env.PORT ?? 3000;

  await app.listen(port);
  console.log(`API:     http://localhost:${port}/api/v1`);
  console.log(`Swagger: http://localhost:${port}/api`);
}

bootstrap();
