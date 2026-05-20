import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({ description: 'Текст сообщения для отправки', example: 'Hello, RabbitMQ!' })
  text!: string;
}