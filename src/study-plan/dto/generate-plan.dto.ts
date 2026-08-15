import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsDateString, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export enum StudyLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export class GeneratePlanDto {
  @ApiProperty({ example: ['Database Systems', 'Operating Systems', 'AI'] })
  @IsArray()
  @IsString({ each: true })
  subjects: string[];

  @ApiProperty({ example: '2026-09-10', description: 'Exam date (ISO format)' })
  @IsDateString()
  examDate: string;

  @ApiProperty({ example: 3, description: 'Available study hours per day' })
  @IsInt()
  @Min(1)
  hoursPerDay: number;

  @ApiProperty({ enum: StudyLevel, example: StudyLevel.INTERMEDIATE })
  @IsIn(Object.values(StudyLevel))
  level: StudyLevel;

  @ApiProperty({
    example: ['Normalization', 'Virtual Memory'],
    description: 'Topics the student currently struggles with',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  weakTopics?: string[];
}
