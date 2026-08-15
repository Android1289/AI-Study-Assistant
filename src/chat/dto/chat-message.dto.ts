import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsIn, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ChatHistoryItem {
  @ApiProperty({ enum: ['user', 'assistant'], example: 'user' })
  @IsIn(['user', 'assistant'])
  role: 'user' | 'assistant';

  @ApiProperty({ example: 'Can you explain database normalization?' })
  @IsString()
  content: string;
}

export class ChatMessageDto {
  @ApiProperty({ example: 'Can you give me a simpler explanation of 3NF?' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({
    type: [ChatHistoryItem],
    required: false,
    description: 'Prior turns of the conversation, oldest first, for context',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatHistoryItem)
  history?: ChatHistoryItem[];
}
