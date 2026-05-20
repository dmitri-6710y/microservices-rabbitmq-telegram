import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  const config = new DocumentBuilder()
    .setTitle('Producer Service API')
    .setDescription('Отправка сообщений в RabbitMQ')
    .setVersion('1.0')
    .addTag('messages')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PRODUCER_PORT || 3000;
  await app.listen(port);
  Logger.log(`Producer service запущен на http://localhost:${port}`);
  Logger.log(`Swagger UI доступен на http://localhost:${port}/api`);
}
bootstrap();