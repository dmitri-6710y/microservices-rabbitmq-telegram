import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { lastValueFrom } from 'rxjs';
import pRetry from 'p-retry';
import { IMessage } from './interfaces/message.interface';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(@Inject('RABBITMQ_CLIENT') private readonly client: ClientProxy) {}

  async sendMessage(text: string): Promise<{ id: string }> {
    const message: IMessage = {
      id: uuidv4(),
      text,
      timestamp: Date.now(),
    };

    this.logger.log(`Попытка отправить сообщение с id: ${message.id}`);

    await pRetry(
      async () => {
        await lastValueFrom(this.client.emit('message.sent', message));
      },
      {
        retries: 3,
        factor: 2,
        minTimeout: 1000,
        onFailedAttempt: (error) => {
          this.logger.warn(`Попытка ${error.attemptNumber} не удалась. Осталось попыток: ${error.retriesLeft}`);
        },
      },
    );

    return { id: message.id };
  }
}