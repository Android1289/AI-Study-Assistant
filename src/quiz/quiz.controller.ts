import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { QuizService } from './quiz.service';
import { GenerateQuizDto } from './dto/generate-quiz.dto';
import { EvaluateQuizDto } from './dto/evaluate-quiz.dto';

@ApiTags('Quiz')
@Controller('quiz')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Post()
  @ApiOperation({
    summary: 'Generate an AI quiz for a topic',
    description: 'Returns a mix of multiple-choice and short-answer questions with correct answers included, for later evaluation.',
  })
  generate(@Body() dto: GenerateQuizDto) {
    return this.quizService.generate(dto);
  }

  @Post('evaluate')
  @ApiOperation({
    summary: "Evaluate a student's quiz answers",
    description: 'Grades MCQs exactly and short answers using AI semantic grading. Returns per-question feedback and an overall score.',
  })
  evaluate(@Body() dto: EvaluateQuizDto) {
    return this.quizService.evaluate(dto);
  }
}
