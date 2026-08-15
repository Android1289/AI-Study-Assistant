import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsNotEmpty } from 'class-validator';
import { StudyLevel } from '../../study-plan/dto/generate-plan.dto';

export class TeachConceptDto {
  @ApiProperty({ example: 'Database Systems' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiProperty({ example: 'Normalization' })
  @IsString()
  @IsNotEmpty()
  topic: string;

  @ApiProperty({ enum: StudyLevel, example: StudyLevel.INTERMEDIATE, required: false })
  @IsOptional()
  @IsIn(Object.values(StudyLevel))
  level?: StudyLevel;
}
