import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class OpenAiService {
  private readonly logger = new Logger(OpenAiService.name);
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.client = new OpenAI({
      apiKey: this.config.get<string>('OPENAI_API_KEY'),
      // Gemini exposes an OpenAI-compatible endpoint, so the OpenAI SDK works
      // unchanged — we just point it at Google's base URL instead. Leave this
      // unset (or set it to https://api.openai.com/v1) to use OpenAI directly.
      baseURL: this.config.get<string>('OPENAI_BASE_URL') || undefined,
    });
    this.model = this.config.get<string>('OPENAI_MODEL') || 'gemini-2.0-flash';
  }

  /**
   * Sends a chat completion request and returns raw text.
   */
  async complete(systemPrompt: string, userPrompt: string, temperature = 0.7): Promise<string> {
    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        temperature,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });

      const text = completion.choices[0]?.message?.content;
      if (!text) {
        throw new Error('Empty response from OpenAI');
      }
      return text;
    } catch (error) {
      this.logger.error('OpenAI completion failed', error as Error);
      throw new InternalServerErrorException('AI generation failed. Please try again.');
    }
  }

  /**
   * Sends a chat completion request and parses the response as JSON.
   * Instructs the model to return JSON only, and strips markdown fences
   * defensively in case the model wraps the output anyway.
   */
  async completeJson<T>(systemPrompt: string, userPrompt: string, temperature = 0.5): Promise<T> {
    const jsonSystemPrompt = `${systemPrompt}\n\nIMPORTANT: Respond with ONLY valid JSON. No markdown fences, no preamble, no explanation.`;
    const raw = await this.complete(jsonSystemPrompt, userPrompt, temperature);
    const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch (error) {
      this.logger.error(`Failed to parse AI JSON response: ${cleaned}`);
      throw new InternalServerErrorException('AI returned an unexpected format. Please try again.');
    }
  }
}
