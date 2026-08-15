import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { StudyLevel } from '../../study-plan/dto/generate-plan.dto';

export class GenerateQuizDto {
  @ApiProperty({ example: 'Operating Systems' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiProperty({ example: 'Virtual Memory' })
  @IsString()
  @IsNotEmpty()
  topic: string;

  @ApiProperty({ example: 5, description: 'Number of questions (1-15)' })
  @IsInt()
  @Min(1)
  @Max(15)
  numQuestions: number;

  @ApiProperty({ enum: StudyLevel, example: StudyLevel.INTERMEDIATE, required: false })
  @IsOptional()
  @IsIn(Object.values(StudyLevel))
  level?: StudyLevel;
}
