import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../db/database.ts';
import { HttpError } from '../http-error.ts';
import { currentUser, requireAuth, type AuthUser } from '../middleware/auth.ts';
import { parse, parseId } from '../middleware/errors.ts';
import { completeLesson, QUIZ_PASS_RATIO } from '../services/progress.ts';

interface LessonRow {
  id: number;
  course_id: number;
  position: number;
  title: string;
  summary: string;
  content: string;
  video_url: string | null;
  duration_minutes: number;
  xp_reward: number;
}

interface QuestionRow {
  id: number;
  prompt: string;
  options: string;
  answer_index: number;
  explanation: string;
}

const quizSchema = z.object({
  answers: z.array(z.number().int().min(0)).min(1, 'Answer at least one question'),
});

function findLesson(db: Db, id: number, user: AuthUser) {
  const lesson = db
    .prepare(
      `SELECT l.*, c.slug AS course_slug, c.title AS course_title, c.is_published
         FROM lessons l JOIN courses c ON c.id = l.course_id
        WHERE l.id = ?`,
    )
    .get(id) as (LessonRow & { course_slug: string; course_title: string; is_published: number }) | undefined;
  if (!lesson || (!lesson.is_published && user.role !== 'admin')) throw HttpError.notFound('Lesson not found');
  return lesson;
}

function questionsFor(db: Db, lessonId: number): QuestionRow[] {
  return db
    .prepare('SELECT id, prompt, options, answer_index, explanation FROM questions WHERE lesson_id = ? ORDER BY position')
    .all(lessonId) as unknown as QuestionRow[];
}

export function lessonsRouter(db: Db): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/:id', (req, res) => {
    const user = currentUser(req);
    const lesson = findLesson(db, parseId(req.params.id), user);

    const siblings = db
      .prepare('SELECT id, title FROM lessons WHERE course_id = ? ORDER BY position')
      .all(lesson.course_id) as { id: number; title: string }[];
    const index = siblings.findIndex((s) => s.id === lesson.id);

    const progress = db
      .prepare('SELECT completed_at, best_score FROM lesson_progress WHERE user_id = ? AND lesson_id = ?')
      .get(user.id, lesson.id) as { completed_at: string; best_score: number | null } | undefined;

    const vocabulary = db
      .prepare('SELECT id, german, english, example FROM vocabulary WHERE lesson_id = ? ORDER BY id')
      .all(lesson.id);

    res.json({
      lesson: {
        id: lesson.id,
        title: lesson.title,
        summary: lesson.summary,
        content: lesson.content,
        videoUrl: lesson.video_url,
        durationMinutes: lesson.duration_minutes,
        xpReward: lesson.xp_reward,
        position: index + 1,
        totalLessons: siblings.length,
        course: { id: lesson.course_id, slug: lesson.course_slug, title: lesson.course_title },
        previous: siblings[index - 1] ?? null,
        next: siblings[index + 1] ?? null,
        completed: Boolean(progress),
        bestScore: progress?.best_score ?? null,
        vocabulary,
        // Answers stay on the server; the client submits choices to /quiz for grading.
        questions: questionsFor(db, lesson.id).map((q) => ({
          id: q.id,
          prompt: q.prompt,
          options: JSON.parse(q.options) as string[],
        })),
      },
    });
  });

  router.post('/:id/complete', (req, res) => {
    const user = currentUser(req);
    const lesson = findLesson(db, parseId(req.params.id), user);
    if (questionsFor(db, lesson.id).length > 0) {
      throw HttpError.badRequest('Pass the lesson quiz to complete this lesson');
    }
    res.json(completeLesson(db, user.id, lesson.id));
  });

  router.post('/:id/quiz', (req, res) => {
    const user = currentUser(req);
    const lesson = findLesson(db, parseId(req.params.id), user);
    const { answers } = parse(quizSchema, req.body);
    const questions = questionsFor(db, lesson.id);
    if (questions.length === 0) throw HttpError.badRequest('This lesson has no quiz');
    if (answers.length !== questions.length) {
      throw HttpError.badRequest(`Expected ${questions.length} answers, got ${answers.length}`);
    }

    const results = questions.map((q, i) => ({
      questionId: q.id,
      selectedIndex: answers[i],
      correctIndex: q.answer_index,
      correct: answers[i] === q.answer_index,
      explanation: q.explanation,
    }));
    const score = results.filter((r) => r.correct).length;
    const total = questions.length;
    const percent = Math.round((score / total) * 100);
    const passed = score / total >= QUIZ_PASS_RATIO;

    db.prepare('INSERT INTO quiz_attempts (user_id, lesson_id, score, total) VALUES (?, ?, ?, ?)').run(
      user.id,
      lesson.id,
      score,
      total,
    );

    const completion = passed
      ? completeLesson(db, user.id, lesson.id, percent)
      : { alreadyCompleted: false, xpEarned: 0, courseCompleted: false };

    res.json({ score, total, percent, passed, passMark: Math.round(QUIZ_PASS_RATIO * 100), results, ...completion });
  });

  return router;
}
