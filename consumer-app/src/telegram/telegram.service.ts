import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken: string;
  private readonly chatId: string;
  private readonly apiUrl: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    const chatId = this.configService.get<string>('TELEGRAM_CHAT_ID');
    if (!token || !chatId) {
      throw new Error('TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID must be set in .env');
    }
    this.botToken = token;
    this.chatId = chatId;
    this.apiUrl = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
  }

  async sendNotification(text: string): Promise<void> {
    const payload = {
      chat_id: this.chatId,
      text: `Новое сообщение:\n\n${text}`,
      parse_mode: 'HTML',
    };

    try {
      const response = await firstValueFrom(
        this.httpService.post(this.apiUrl, payload),
      );
      if (response.data?.ok) {
        this.logger.log(`Уведомление отправлено в Telegram: ${text.substring(0, 50)}...`);
      } else {
        throw new Error(`Telegram API вернул ошибку: ${JSON.stringify(response.data)}`);
      }
    } catch (error) {
      this.logger.error(`Ошибка отправки в Telegram: ${error}`);
      throw error;
    }
  }
}