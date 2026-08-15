import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { ChatMessageDto } from './dto/chat-message.dto';

const SYSTEM_PROMPT = `You are the AI Study Assistant chatbot — a friendly, encouraging study companion.
You help students understand concepts, plan their study time, stay motivated, and prepare for exams.
Keep answers focused, conversational, and appropriately concise (a few sentences to a short paragraph
unless the student asks for depth). If a student seems stressed, be supportive and practical.`;

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.client = new OpenAI({
      apiKey: this.config.get<string>('OPENAI_API_KEY'),
      baseURL: this.config.get<string>('OPENAI_BASE_URL') || undefined,
    });
    this.model = this.config.get<string>('OPENAI_MODEL') || 'gemini-2.0-flash';
  }

  async chat(dto: ChatMessageDto): Promise<{ reply: string }> {
    try {
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...(dto.history || []).map((h) => ({ role: h.role, content: h.content }) as OpenAI.Chat.ChatCompletionMessageParam),
        { role: 'user', content: dto.message },
      ];

      const completion = await this.client.chat.completions.create({
        model: this.model,
        temperature: 0.7,
        messages,
      });

      const reply = completion.choices[0]?.message?.content;
      if (!reply) throw new Error('Empty chat response');
      return { reply };
    } catch (error) {
      this.logger.error('Chat completion failed', error as Error);
      throw new InternalServerErrorException('AI chat failed. Please try again.');
    }
  }
}
