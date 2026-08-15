import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { ChatMessageDto } from './dto/chat-message.dto';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({
    summary: 'Chat with the AI study companion',
    description: 'General-purpose conversational endpoint. Send the latest message plus optional prior turns for context.',
  })
  chat(@Body() dto: ChatMessageDto) {
    return this.chatService.chat(dto);
  }
}
