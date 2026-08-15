import { Injectable } from '@nestjs/common';
import { OpenAiService } from '../openai/openai.service';
import { GeneratePlanDto } from './dto/generate-plan.dto';

export interface StudyTask {
  subject: string;
  topic: string;
  minutes: number;
  priority: 'high' | 'medium' | 'low';
}

export interface StudyDay {
  day: string;
  tasks: StudyTask[];
}

export interface StudyPlanResult {
  examDate: string;
  daysUntilExam: number;
  totalDailyMinutes: number;
  plan: StudyDay[];
  focusNotes: string;
}

@Injectable()
export class StudyPlanService {
  constructor(private readonly openAi: OpenAiService) {}

  private daysUntil(examDate: string): number {
    const diff = new Date(examDate).getTime() - Date.now();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  async generate(dto: GeneratePlanDto): Promise<StudyPlanResult> {
    const daysUntilExam = this.daysUntil(dto.examDate);
    const planLengthDays = Math.min(daysUntilExam, 7); // generate a rolling 1-week plan
    const totalDailyMinutes = dto.hoursPerDay * 60;

    const systemPrompt = `You are an expert academic study planner. You design realistic, balanced,
day-by-day study schedules that prioritize a student's weak topics while still covering all subjects.
Always respect the student's available daily time. Break each day into subject/topic blocks with
minute allocations that sum to approximately the daily total. Return JSON only, matching this exact shape:
{
  "plan": [
    { "day": "Monday", "tasks": [ { "subject": "string", "topic": "string", "minutes": number, "priority": "high"|"medium"|"low" } ] }
  ],
  "focusNotes": "a short paragraph of study strategy advice tailored to the student"
}`;

    const userPrompt = `Create a ${planLengthDays}-day study plan.
Subjects: ${dto.subjects.join(', ')}
Exam date: ${dto.examDate} (${daysUntilExam} days from now)
Available time: ${dto.hoursPerDay} hours/day (${totalDailyMinutes} minutes/day)
Current level: ${dto.level}
Weak topics needing extra focus: ${dto.weakTopics?.length ? dto.weakTopics.join(', ') : 'none specified'}

Rules:
- Give weak topics higher priority and slightly more time early in the plan.
- Rotate all subjects across the week; don't neglect any subject for too long.
- Each day's task minutes should sum to roughly ${totalDailyMinutes} minutes (+/- 15).
- Use concrete topic names appropriate to each subject, not just the subject name.`;

    const aiResult = await this.openAi.completeJson<{
      plan: StudyDay[];
      focusNotes: string;
    }>(systemPrompt, userPrompt, 0.6);

    return {
      examDate: dto.examDate,
      daysUntilExam,
      totalDailyMinutes,
      plan: aiResult.plan,
      focusNotes: aiResult.focusNotes,
    };
  }

  /** Renders a StudyPlanResult as HTML for use in the email report. */
  toHtml(result: StudyPlanResult): string {
    const days = result.plan
      .map(
        (d) => `
        <h3 style="margin-bottom:4px;">${d.day}</h3>
        <ul style="margin-top:0;">
          ${d.tasks
            .map(
              (t) =>
                `<li>${t.subject} — ${t.topic} <strong>(${t.minutes} min)</strong> ${
                  t.priority === 'high' ? '🔥' : ''
                }</li>`,
            )
            .join('')}
        </ul>`,
      )
      .join('');
    return `${days}<p style="margin-top:12px;"><em>${result.focusNotes}</em></p>`;
  }
}
