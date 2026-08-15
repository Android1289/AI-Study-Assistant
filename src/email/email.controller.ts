import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EmailService } from './email.service';
import { SendPlanDto } from './dto/send-plan.dto';
import { SendReportDto } from './dto/send-report.dto';
import { SendReminderDto } from './dto/send-reminder.dto';

@ApiTags('Email')
@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('study-plan')
  @ApiOperation({ summary: 'Email a generated study plan to the student' })
  sendPlan(@Body() dto: SendPlanDto) {
    return this.emailService.sendStudyPlan(dto);
  }

  @Post('report')
  @ApiOperation({ summary: 'Email a study progress report (quiz results, hours studied)' })
  sendReport(@Body() dto: SendReportDto) {
    return this.emailService.sendProgressReport(dto);
  }

  @Post('reminder')
  @ApiOperation({ summary: 'Email a daily study reminder' })
  sendReminder(@Body() dto: SendReminderDto) {
    return this.emailService.sendReminder(dto);
  }
}
