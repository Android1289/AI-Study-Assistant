import { Injectable } from '@nestjs/common';
import { OpenAiService } from '../openai/openai.service';
import { GenerateQuizDto } from './dto/generate-quiz.dto';
import { EvaluateQuizDto } from './dto/evaluate-quiz.dto';

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'short_answer';
  question: string;
  options?: string[];
  correctAnswer: string;
}

export interface QuizResult {
  subject: string;
  topic: string;
  questions: QuizQuestion[];
}

export interface QuestionFeedback {
  questionId: string;
  correct: boolean;
  scoreOutOf1: number; // 1 for correct, 0 for wrong, fractional for partially-correct short answers
  feedback: string;
}

export interface EvaluationResult {
  subject: string;
  score: number;
  total: number;
  percentage: number;
  breakdown: QuestionFeedback[];
  overallFeedback: string;
}

@Injectable()
export class QuizService {
  constructor(private readonly openAi: OpenAiService) {}

  async generate(dto: GenerateQuizDto): Promise<QuizResult> {
    const level = dto.level || 'Intermediate';

    const systemPrompt = `You are an exam question writer. You create clear, unambiguous quiz questions
that test real understanding, not trivia. Mix multiple-choice (mcq) and short-answer (short_answer) question
types. Return JSON only, matching this exact shape:
{
  "questions": [
    { "id": "q1", "type": "mcq", "question": "string", "options": ["a","b","c","d"], "correctAnswer": "string (must exactly match one of the options)" },
    { "id": "q2", "type": "short_answer", "question": "string", "correctAnswer": "string (a concise ideal answer)" }
  ]
}`;

    const userPrompt = `Generate ${dto.numQuestions} quiz questions on the topic "${dto.topic}"
within the subject "${dto.subject}", for a student at ${level} level. Roughly 60% mcq, 40% short_answer.
Number question ids sequentially as q1, q2, q3, etc.`;

    const result = await this.openAi.completeJson<{ questions: QuizQuestion[] }>(
      systemPrompt,
      userPrompt,
      0.7,
    );

    return {
      subject: dto.subject,
      topic: dto.topic,
      questions: result.questions,
    };
  }

  async evaluate(dto: EvaluateQuizDto): Promise<EvaluationResult> {
    const answerMap = new Map(dto.studentAnswers.map((a) => [a.questionId, a.answer]));

    // MCQs are graded deterministically (exact match). Short answers are graded by AI
    // for semantic correctness, since students won't phrase things identically.
    const shortAnswerQuestions = dto.questions.filter((q) => q.type === 'short_answer');

    let aiGrading: Record<string, { scoreOutOf1: number; feedback: string }> = {};
    if (shortAnswerQuestions.length > 0) {
      const gradingSystemPrompt = `You are a fair, encouraging exam grader. For each short-answer question,
compare the student's answer to the ideal/correct answer and judge it on MEANING, not exact wording.
Give a score from 0 to 1 (1 = fully correct, 0.5 = partially correct, 0 = incorrect) and one sentence of
constructive feedback. Return JSON only, matching this exact shape:
{ "grades": { "<questionId>": { "scoreOutOf1": number, "feedback": "string" } } }`;

      const gradingUserPrompt = shortAnswerQuestions
        .map(
          (q) => `Question (${q.id}): ${q.question}
Ideal answer: ${q.correctAnswer}
Student answer: ${answerMap.get(q.id) || '(no answer given)'}`,
        )
        .join('\n\n');

      const graded = await this.openAi.completeJson<{
        grades: Record<string, { scoreOutOf1: number; feedback: string }>;
      }>(gradingSystemPrompt, gradingUserPrompt, 0.3);
      aiGrading = graded.grades;
    }

    const breakdown: QuestionFeedback[] = dto.questions.map((q) => {
      const studentAnswer = answerMap.get(q.id) || '';
      if (q.type === 'mcq') {
        const correct =
          studentAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
        return {
          questionId: q.id,
          correct,
          scoreOutOf1: correct ? 1 : 0,
          feedback: correct
            ? 'Correct!'
            : `Not quite. The correct answer is: ${q.correctAnswer}`,
        };
      }
      const grade = aiGrading[q.id] || { scoreOutOf1: 0, feedback: 'Could not be graded.' };
      return {
        questionId: q.id,
        correct: grade.scoreOutOf1 >= 0.75,
        scoreOutOf1: grade.scoreOutOf1,
        feedback: grade.feedback,
      };
    });

    const score = Math.round(breakdown.reduce((sum, b) => sum + b.scoreOutOf1, 0) * 100) / 100;
    const total = dto.questions.length;
    const percentage = Math.round((score / total) * 100);

    const overallFeedback =
      percentage >= 80
        ? 'Excellent work — you have a strong grasp of this topic!'
        : percentage >= 50
          ? 'Good effort. Review the topics you missed before moving on.'
          : "This topic needs more review — consider revisiting it before your exam.";

    return { subject: dto.subject, score, total, percentage, breakdown, overallFeedback };
  }
}
