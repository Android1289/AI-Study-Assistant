import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsDateString, IsEmail, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class SendReportDto {
  @ApiProperty({ example: 'student@example.com' })
  @IsEmail()
  to: string;

  @ApiProperty({ example: 'Ali' })
  @IsString()
  @IsNotEmpty()
  studentName: string;

  @ApiProperty({ example: '2026-09-10' })
  @IsDateString()
  examDate: string;

  @ApiProperty({
    example: [
      { subject: 'Database Systems', score: 8, total: 10 },
      { subject: 'Operating Systems', score: 6, total: 10 },
    ],
  })
  @IsArray()
  quizResults: { subject: string; score: number; total: number }[];

  @ApiProperty({ example: 12, description: 'Total hours studied so far' })
  @IsNumber()
  hoursStudied: number;
}
