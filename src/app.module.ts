import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { SentryModule } from '@sentry/nestjs/setup';
import { join } from 'path';
import { APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller';
import { SentryExceptionFilter } from './common/filters/sentry-exception.filter';
import { OpenAiModule } from './openai/openai.module';
import { StudyPlanModule } from './study-plan/study-plan.module';
import { TeachingModule } from './teaching/teaching.module';
import { QuizModule } from './quiz/quiz.module';
import { EmailModule } from './email/email.module';
import { ChatModule } from './chat/chat.module';
import { RemindersModule } from './reminders/reminders.module';

@Module({
  imports: [
    // Must be registered first so Sentry can instrument everything else.
    SentryModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    // Serves the static frontend (frontend/index.html) directly from the
    // NestJS server, so the whole app runs from a single `npm run start:dev`.
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'frontend'),
      exclude: ['/api/*', '/health', '/chat/*', '/email/*', '/quiz/*', '/reminders/*', '/study-plan/*', '/teach/*'],
    }),
    OpenAiModule,
    StudyPlanModule,
    TeachingModule,
    QuizModule,
    EmailModule,
    ChatModule,
    RemindersModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryExceptionFilter,
    },
  ],
})
export class AppModule {}