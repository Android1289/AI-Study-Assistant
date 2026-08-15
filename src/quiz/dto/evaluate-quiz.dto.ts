import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsNotEmpty, IsString, ValidateNested } from 'class-validator';

export class QuizQuestionInput {
  @ApiProperty({ example: 'q1' })
  @IsString()
  id: string;

  @ApiProperty({ enum: ['mcq', 'short_answer'], example: 'mcq' })
  @IsIn(['mcq', 'short_answer'])
  type: 'mcq' | 'short_answer';

  @ApiProperty({ example: 'What is thrashing in virtual memory?' })
  @IsString()
  question: string;

  @ApiProperty({
    example: ['Excessive paging causing low CPU utilization', 'A CPU scheduling algorithm', 'A disk defragmentation technique', 'A type of memory leak'],
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @ApiProperty({ example: 'Excessive paging causing low CPU utilization' })
  @IsString()
  correctAnswer: string;
}

export class StudentAnswer {
  @ApiProperty({ example: 'q1' })
  @IsString()
  questionId: string;

  @ApiProperty({ example: 'Excessive paging causing low CPU utilization' })
  @IsString()
  answer: string;
}

export class EvaluateQuizDto {
  @ApiProperty({ example: 'Operating Systems' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiProperty({ type: [QuizQuestionInput], description: 'The original quiz questions (as returned by POST /quiz), including correct answers' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionInput)
  questions: QuizQuestionInput[];

  @ApiProperty({ type: [StudentAnswer], description: "The student's submitted answers" })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StudentAnswer)
  studentAnswers: StudentAnswer[];
}
