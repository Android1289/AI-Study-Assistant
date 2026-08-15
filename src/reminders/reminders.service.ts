import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../email/email.service';
import { SubscribeDto } from './dto/subscribe.dto';

/**
 * In-memory reminder subscriptions. In a production build this would be a
 * database table, but for this one-week demo project an in-memory Map keeps
 * the assignment focused on the four required integrations (AI, email,
 * Swagger, Sentry) rather than persistence/infra.
 */
@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);
  private readonly subscriptions = new Map<string, SubscribeDto>();

  constructor(
    private readonly emailService: EmailService,
    private readonly config: ConfigService,
  ) {}

  subscribe(dto: SubscribeDto) {
    this.subscriptions.set(dto.email, dto);
    return { subscribed: true, email: dto.email, count: this.subscriptions.size };
  }

  unsubscribe(email: string) {
    const existed = this.subscriptions.delete(email);
    return { unsubscribed: existed, email };
  }

  list() {
    return Array.from(this.subscriptions.values());
  }

  /** Manually trigger reminders for everyone subscribed (also used by the cron job). */
  async sendAllNow() {
    const results: { email: string; status: 'sent' | 'failed'; id?: string }[] = [];
    for (const sub of this.subscriptions.values()) {
      try {
        const res = await this.emailService.sendReminder({
          to: sub.email,
          studentName: sub.studentName,
          todaysTasks: sub.todaysTasks,
        });
        results.push({ email: sub.email, status: 'sent', id: res.id });
      } catch (error) {
        this.logger.error(`Failed to send reminder to ${sub.email}`, error as Error);
        results.push({ email: sub.email, status: 'failed' });
      }
    }
    return results;
  }

  // Default: every day at 8:00 AM server time. Override via DAILY_REMINDER_CRON env var
  // is read at startup in reminders.module.ts if you need a custom schedule.
  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async handleDailyReminderCron() {
    if (this.subscriptions.size === 0) return;
    this.logger.log(`Sending daily reminders to ${this.subscriptions.size} subscriber(s)`);
    await this.sendAllNow();
  }
}
