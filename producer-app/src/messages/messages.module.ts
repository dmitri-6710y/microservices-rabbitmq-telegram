import { Module } from '@nestjs/common';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [MessagesController],
  providers: [
    MessagesService,
    {
      provide: 'RABBITMQ_CLIENT',
      useFactory: (configService: ConfigService) => {
        const rabbitmqUrl = configService.get<string>('RABBITMQ_URL');
        const queueName = configService.get<string>('QUEUE_NAME');
        
        if (!rabbitmqUrl || !queueName) {
          throw new Error('RABBITMQ_URL and QUEUE_NAME must be defined in environment');
        }
        
        return ClientProxyFactory.create({
          transport: Transport.RMQ,
          options: {
            urls: [rabbitmqUrl],
            queue: queueName,
            noAck: true,
            routingKey: 'message.sent',
            exchange: 'amq.topic',
            persistent: true,
            replyQueue: undefined,
          },
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: ['RABBITMQ_CLIENT'],
})
export class MessagesModule {}