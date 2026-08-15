import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { SendPlanDto } from './dto/send-plan.dto';
import { SendReminderDto } from './dto/send-reminder.dto';
import { SendReportDto } from './dto/send-report.dto';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend;
  private readonly fromEmail: string;

  constructor(private readonly config: ConfigService) {
    this.resend = new Resend(this.config.get<string>('RESEND_API_KEY'));
    this.fromEmail =
      this.config.get<string>('RESEND_FROM_EMAIL') || 'Study Assistant <onboarding@resend.dev>';
  }

  private wrapper(title: string, bodyHtml: string): string {
    return `
      <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background:#4f46e5; padding:20px; border-radius:8px 8px 0 0;">
          <h1 style="color:#fff; margin:0; font-size:20px;">🎓 ${title}</h1>
        </div>
        <div style="border:1px solid #e5e7eb; border-top:none; padding:24px; border-radius:0 0 8px 8px;">
          ${bodyHtml}
        </div>
        <p style="color:#9ca3af; font-size:12px; margin-top:16px;">Sent by your AI Study Assistant.</p>
      </div>
    `;
  }

  async sendStudyPlan(dto: SendPlanDto) {
    return this.send(
      dto.to,
      `Your Personalized Study Plan is Ready 📚`,
      this.wrapper(
        `Hi ${dto.studentName}, here's your study plan`,
        dto.planHtml,
      ),
    );
  }

  async sendProgressReport(dto: SendReportDto) {
    const rows = dto.quizResults
      .map(
        (r) => `<tr>
          <td style="padding:8px;border-bottom:1px solid #eee;">${r.subject}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;">${r.score}/${r.total}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;">${Math.round((r.score / r.total) * 100)}%</td>
        </tr>`,
      )
      .join('');

    const body = `
      <p>Hi ${dto.studentName},</p>
      <p>Here's your study progress report ahead of your exam on <strong>${dto.examDate}</strong>.</p>
      <p><strong>Total hours studied:</strong> ${dto.hoursStudied}</p>
      <table style="width:100%; border-collapse:collapse; margin-top:12px;">
        <thead>
          <tr style="background:#f3f4f6; text-align:left;">
            <th style="padding:8px;">Subject</th>
            <th style="padding:8px;">Score</th>
            <th style="padding:8px;">Percentage</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:16px;">Keep going — consistency beats cramming! 💪</p>
    `;

    return this.send(dto.to, `Your Study Progress Report 📊`, this.wrapper('Progress Report', body));
  }

  async sendReminder(dto: SendReminderDto) {
    const body = `
      <p>Hi ${dto.studentName},</p>
      <p>Just a friendly reminder of today's study tasks:</p>
      <p style="background:#f9fafb; padding:12px; border-radius:6px; white-space:pre-line;">${dto.todaysTasks}</p>
      <p>You've got this. Small consistent sessions add up fast. 🚀</p>
    `;
    return this.send(dto.to, `📅 Today's Study Reminder`, this.wrapper('Daily Reminder', body));
  }

  private async send(to: string, subject: string, html: string) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to,
        subject,
        html,
      });
      if (error) {
        this.logger.error(`Resend error: ${JSON.stringify(error)}`);
        throw new InternalServerErrorException('Failed to send email.');
      }
      return { id: data?.id, to, subject };
    } catch (error) {
      this.logger.error('Email send failed', error as Error);
      throw new InternalServerErrorException('Failed to send email.');
    }
  }
}
