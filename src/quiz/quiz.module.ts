import { Module } from '@nestjs/common';
import { OpenAiModule } from '../openai/openai.module';
import { QuizController } from './quiz.controller';
import { QuizService } from './quiz.service';

@Module({
  imports: [OpenAiModule],
  controllers: [QuizController],
  providers: [QuizService],
})
export class QuizModule {}
