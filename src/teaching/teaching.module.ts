import { Module } from '@nestjs/common';
import { OpenAiModule } from '../openai/openai.module';
import { TeachingController } from './teaching.controller';
import { TeachingService } from './teaching.service';

@Module({
  imports: [OpenAiModule],
  controllers: [TeachingController],
  providers: [TeachingService],
})
export class TeachingModule {}
