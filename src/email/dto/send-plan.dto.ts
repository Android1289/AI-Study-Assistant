import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SendPlanDto {
  @ApiProperty({ example: 'student@example.com' })
  @IsEmail()
  to: string;

  @ApiProperty({ example: 'Ali' })
  @IsString()
  @IsNotEmpty()
  studentName: string;

  @ApiProperty({
    description: 'Pre-formatted HTML or plain text of the study plan (typically the output of POST /study-plan)',
    example: '<h2>Monday</h2><ul><li>DB — Normalization (60 min)</li></ul>',
  })
  @IsString()
  @IsNotEmpty()
  planHtml: string;
}
