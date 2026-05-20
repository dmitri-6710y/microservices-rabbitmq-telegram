import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';

@ApiTags('messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Отправить сообщение в RabbitMQ' })
  @ApiBody({ type: SendMessageDto })
  @ApiResponse({ status: 202, description: 'Сообщение принято к отправке'})
  @ApiResponse({ status: 500, description: 'Ошибка при отправке' })
  async sendMessage(@Body() body: SendMessageDto) {
    const result = await this.messagesService.sendMessage(body.text);
    return result;
  }
}