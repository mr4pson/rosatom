import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Master-Detail Documents API')
    .setDescription(
      'Documents (master) and details (detail). ' +
        'Document amount is recalculated from details and is read-only.',
    )
    .setVersion('1.0')
    .addTag('documents')
    .addTag('error-logs')
    .addTag('health')
    .build();

  return SwaggerModule.createDocument(app, config);
}

export function setupSwagger(app: INestApplication): OpenAPIObject {
  const document = buildOpenApiDocument(app);
  SwaggerModule.setup('api', app, document, {
    jsonDocumentUrl: 'api-json',
  });
  return document;
}
