// Sentry must be the very first import so it can instrument everything else.
import './instrument';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors();

  // --- Swagger / OpenAPI documentation ---
  const config = new DocumentBuilder()
    .setTitle('AI Study Assistant API')
    .setDescription(
      'An AI-powered study companion: personalized study plans, concept teaching, ' +
        'quiz generation & evaluation, a study chatbot, and email reports/reminders.',
    )
    .setVersion('1.0')
    .addTag('Study Plan')
    .addTag('Teaching')
    .addTag('Quiz')
    .addTag('Chat')
    .addTag('Email')
    .addTag('Reminders')
    .addTag('Health')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`🚀 AI Study Assistant running on http://localhost:${port}`);
  logger.log(`📚 Swagger docs available at http://localhost:${port}/api/docs`);
}
bootstrap();
