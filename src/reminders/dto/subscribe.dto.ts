import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SubscribeDto {
  @ApiProperty({ example: 'student@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Ali' })
  @IsString()
  @IsNotEmpty()
  studentName: string;

  @ApiProperty({ example: 'DB — Normalization (60 min), OS — Virtual Memory (60 min), AI — Search Algorithms (60 min)' })
  @IsString()
  @IsNotEmpty()
  todaysTasks: string;
}
