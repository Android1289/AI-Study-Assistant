import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SendReminderDto {
  @ApiProperty({ example: 'student@example.com' })
  @IsEmail()
  to: string;

  @ApiProperty({ example: 'Ali' })
  @IsString()
  @IsNotEmpty()
  studentName: string;

  @ApiProperty({ example: 'DB — Normalization (60 min), OS — Virtual Memory (60 min)' })
  @IsString()
  @IsNotEmpty()
  todaysTasks: string;
}
