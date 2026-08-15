import { Injectable } from '@nestjs/common';
import { OpenAiService } from '../openai/openai.service';
import { TeachConceptDto } from './dto/teach-concept.dto';

export interface TeachingResult {
  subject: string;
  topic: string;
  explanation: string;
  keyPoints: string[];
  example: string;
  commonMistakes: string[];
}

@Injectable()
export class TeachingService {
  constructor(private readonly openAi: OpenAiService) {}

  async teach(dto: TeachConceptDto): Promise<TeachingResult> {
    const level = dto.level || 'Intermediate';

    const systemPrompt = `You are a patient, clear university tutor. You explain concepts simply,
using plain language and concrete examples, calibrated to the student's level. Return JSON only,
matching this exact shape:
{
  "explanation": "a clear 3-5 sentence explanation of the concept",
  "keyPoints": ["short bullet point", "short bullet point", "..."],
  "example": "one concrete worked example illustrating the concept",
  "commonMistakes": ["a common misconception or mistake students make", "..."]
}`;

    const userPrompt = `Explain the topic "${dto.topic}" from the subject "${dto.subject}" to a student
at ${level} level. Keep it focused and practical for exam preparation.`;

    const result = await this.openAi.completeJson<{
      explanation: string;
      keyPoints: string[];
      example: string;
      commonMistakes: string[];
    }>(systemPrompt, userPrompt, 0.5);

    return {
      subject: dto.subject,
      topic: dto.topic,
      ...result,
    };
  }
}
