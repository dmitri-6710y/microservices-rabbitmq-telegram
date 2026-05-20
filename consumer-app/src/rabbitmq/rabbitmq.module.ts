import { Module } from '@nestjs/common';
import { RabbitmqController } from './rabbitmq.controller';
import { IdempotencyService } from '../common/services/idempotency.service';
import { TelegramModule } from '../telegram/telegram.module';

@Module({
  imports: [TelegramModule],
  controllers: [RabbitmqController],
  providers: [IdempotencyService],
})
export class RabbitmqModule {}