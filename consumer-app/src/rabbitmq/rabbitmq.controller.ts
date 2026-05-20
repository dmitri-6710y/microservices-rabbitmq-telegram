import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import type { IMessage } from '../common/interfaces/message.interface';
import { IdempotencyService } from '../common/services/idempotency.service';
import { TelegramService } from '../telegram/telegram.service';

@Controller()
export class RabbitmqController {
  private readonly logger = new Logger(RabbitmqController.name);
  private retryCounts = new Map<string, number>();
  private readonly maxRetries = 3;

  constructor(
    private idempotencyService: IdempotencyService,
    private telegramService: TelegramService,
  ) {}

  @EventPattern('message.sent')
  async handleMessage(@Payload() message: IMessage, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    const messageId = message.id;

    if (this.idempotencyService.hasProcessed(messageId)) {
      this.logger.warn(`Сообщение ${messageId} уже обработано, ack`);
      channel.ack(originalMsg);
      return;
    }

    let retryCount = this.retryCounts.get(messageId) || 0;
    this.logger.log(`Обработка ${messageId}, попытка ${retryCount + 1}/${this.maxRetries + 1}`);

    try {
      await this.telegramService.sendNotification(message.text);
      this.idempotencyService.markProcessed(messageId);
      this.retryCounts.delete(messageId);
      channel.ack(originalMsg);
      this.logger.log(`Сообщение ${messageId} обработано успешно`);
    } catch (error) {
      if (retryCount >= this.maxRetries) {
        this.logger.error(`Сообщение ${messageId} не обработано после ${this.maxRetries} попыток. Отбрасываем.`);
        this.retryCounts.delete(messageId);
        channel.ack(originalMsg);
      } else {
        this.retryCounts.set(messageId, retryCount + 1);
        this.logger.warn(`Ошибка, сообщение ${messageId} будет повторено (${retryCount + 1}/${this.maxRetries})`);
        channel.nack(originalMsg, false, true);
      }
    }
  }
}