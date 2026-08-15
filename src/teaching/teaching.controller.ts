import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { TeachingService } from './teaching.service';
import { TeachConceptDto } from './dto/teach-concept.dto';

@ApiTags('Teaching')
@Controller('teach')
export class TeachingController {
  constructor(private readonly teachingService: TeachingService) {}

  @Post()
  @ApiOperation({
    summary: 'Get an AI explanation of a concept',
    description: 'Returns a tutor-style explanation, key points, a worked example, and common mistakes for a given subject/topic.',
  })
  teach(@Body() dto: TeachConceptDto) {
    return this.teachingService.teach(dto);
  }
}
