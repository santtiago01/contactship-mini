import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private openai: OpenAI;

  constructor(private readonly configService: ConfigService) {
      const apiKey = this.configService.get<string>('OPENAI_API_KEY');

      if (!apiKey) {
        throw new Error('OpenAI API key is not configured');
      }

      this.openai = new OpenAI({ apiKey });
  }

  async generateSummary(input: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  }): Promise<{ summary: string; next_action: string }> {
    const prompt = `
      You are a CRM assistant.

      Generate:
      1. A short professional summary of the lead
      2. One concrete next action

      Return ONLY valid JSON in this format:
      {
        "summary": "string",
        "next_action": "string"
      }

      Lead data:
      Name: ${input.firstName} ${input.lastName}
      Email: ${input.email}
      Phone: ${input.phone ?? 'N/A'}`
    ;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      messages: [{ role: 'user', content: prompt }],
    });

    try {
      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('Empty AI response');
      }
      return JSON.parse(content);
    } catch (err) {
      this.logger.error('Respuesta IA inválida', err);
      throw new Error('Invalid AI response format');
    }
  }
}
