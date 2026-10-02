import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../db/database.ts';
import { transaction } from '../db/database.ts';
import { HttpError } from '../http-error.ts';
import { requireRole } from '../middleware/auth.ts';
import { parse, parseId } from '../middleware/errors.ts';
import { serializeCourse } from './courses.ts';
import { LEVELS } from './users.ts';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const courseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and dashes')
    .max(80)
    .optional(),
  description: z.string().trim().min(10).max(2000),
  level: z.enum(LEVELS),
  category: z.string().trim().min(2).max(50),
  image: z.string().trim().max(500).default('assets/images/german-a1.webp'),
  instructor: z.string().trim().min(2).max(80),
  isPublished: z.boolean().default(false),
});

const vocabSchema = z.object({
  german: z.string().trim().min(1).max(200),
  english: z.string().trim().min(1).max(200),
  example: z.string().trim().max(500).nullish(),
});

const questionSchema = z
  .object({
    prompt: z.string().trim().min(3).max(500),
    options: z.array(z.string().trim().min(1).max(200)).min(2).max(6),
    answerIndex: z.number().int().min(0),
    explanation: z.string().trim().max(1000).default(''),
  })
  .refine((q) => q.answerIndex < q.options.length, {
    message: 'answerIndex must point at one of the options',
    path: ['answerIndex'],
  });

const lessonSchema = z.object({
  title: z.string().trim().min(3).max(120),
  summary: z.string().trim().max(500).default(''),
  content: z.string().max(20_000).default(''),
  videoUrl: z.url().nullish(),
  durationMinutes: z.number().int().min(1).max(240).default(10),
  xpReward: z.number().int().min(0).max(500).default(20),
  vocabulary: z.array(vocabSchema).max(100).default([]),
  questions: z.array(questionSchema).max(30).default([]),
});

type CourseInput = z.infer<typeof courseSchema>;
export type LessonInput = z.infer<typeof lessonSchema>;

export function insertCourse(db: Db, input: CourseInput): number {
  const slug = input.slug ?? slugify(input.title);
  if (db.prepare('SELECT 1 FROM courses WHERE slug = ?').get(slug)) {
    throw HttpError.conflict(`A course with slug "${slug}" already exists`);
  }
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO courses (slug, title, description, level, category, image, instructor, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      slug,
      input.title,
      input.description,
      input.level,
      input.category,
      input.image,
      input.instructor,
      input.isPublished ? 1 : 0,
    );
  return Number(lastInsertRowid);
}

export function insertLesson(db: Db, courseId: number, input: LessonInput): number {
  const { next } = db
    .prepare('SELECT COALESCE(MAX(position), 0) + 1 AS next FROM lessons WHERE course_id = ?')
    .get(courseId) as { next: number };
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO lessons (course_id, position, title, summary, content, video_url, duration_minutes, xp_reward)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      courseId,
      next,
      input.title,
      input.summary,
      input.content,
      input.videoUrl ?? null,
      input.durationMinutes,
      input.xpReward,
    );
  const lessonId = Number(lastInsertRowid);

  const vocabStmt = db.prepare('INSERT INTO vocabulary (lesson_id, german, english, example) VALUES (?, ?, ?, ?)');
  for (const v of input.vocabulary) vocabStmt.run(lessonId, v.german, v.english, v.example ?? null);

  const questionStmt = db.prepare(
    'INSERT INTO questions (lesson_id, position, prompt, options, answer_index, explanation) VALUES (?, ?, ?, ?, ?, ?)',
  );
  input.questions.forEach((q, i) =>
    questionStmt.run(lessonId, i + 1, q.prompt, JSON.stringify(q.options), q.answerIndex, q.explanation),
  );
  return lessonId;
}

function requireCourse(db: Db, id: number) {
  const row = db.prepare('SELECT * FROM courses WHERE id = ?').get(id);
  if (!row) throw HttpError.notFound('Course not found');
  return row;
}

export function adminRouter(db: Db): Router {
  const router = Router();
  router.use(requireRole('admin'));

  router.get('/stats', (_req, res) => {
    const totals = db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM users WHERE role = 'student') AS students,
           (SELECT COUNT(*) FROM courses) AS courses,
           (SELECT COUNT(*) FROM courses WHERE is_published = 1) AS publishedCourses,
           (SELECT COUNT(*) FROM lessons) AS lessons,
           (SELECT COUNT(*) FROM enrollments) AS enrollments,
           (SELECT COUNT(*) FROM enrollments WHERE completed_at IS NOT NULL) AS completions,
           (SELECT COUNT(*) FROM lesson_progress) AS lessonsCompleted,
           (SELECT COUNT(*) FROM quiz_attempts) AS quizAttempts,
           (SELECT COUNT(DISTINCT user_id) FROM daily_activity WHERE day >= date('now', '-6 days')) AS activeLearners7d`,
      )
      .get();
    const popularCourses = db
      .prepare(
        `SELECT c.id, c.title, c.level,
                COUNT(e.user_id) AS students,
                SUM(e.completed_at IS NOT NULL) AS completions
           FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id
          GROUP BY c.id ORDER BY students DESC, c.id LIMIT 5`,
      )
      .all();
    const recentUsers = db
      .prepare(
        `SELECT id, name, email, level, xp, strftime('%Y-%m-%dT%H:%M:%SZ', created_at) AS createdAt
           FROM users WHERE role = 'student' ORDER BY created_at DESC, id DESC LIMIT 5`,
      )
      .all();
    res.json({ totals, popularCourses, recentUsers });
  });

  router.get('/courses', (_req, res) => {
    const rows = db
      .prepare(
        `SELECT c.*,
                (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count,
                (SELECT SUM(duration_minutes) FROM lessons l WHERE l.course_id = c.id) AS duration_minutes,
                (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
                (SELECT ROUND(AVG(rating), 1) FROM reviews r WHERE r.course_id = c.id) AS rating,
                (SELECT COUNT(*) FROM reviews r WHERE r.course_id = c.id) AS review_count
           FROM courses c ORDER BY c.created_at DESC, c.id DESC`,
      )
      .all() as unknown as Parameters<typeof serializeCourse>[1][];
    res.json({ courses: rows.map((r) => serializeCourse(db, r)) });
  });

  router.post('/courses', (req, res) => {
    const id = insertCourse(db, parse(courseSchema, req.body));
    res.status(201).json({ id });
  });

  router.patch('/courses/:id', (req, res) => {
    const id = parseId(req.params.id);
    requireCourse(db, id);
    const body = parse(courseSchema.partial(), req.body);
    const columns: Record<string, unknown> = {
      title: body.title,
      slug: body.slug,
      description: body.description,
      level: body.level,
      category: body.category,
      image: body.image,
      instructor: body.instructor,
      is_published: body.isPublished === undefined ? undefined : Number(body.isPublished),
    };
    const entries = Object.entries(columns).filter(([, v]) => v !== undefined);
    if (entries.length > 0) {
      try {
        db.prepare(`UPDATE courses SET ${entries.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`).run(
          ...(entries.map(([, v]) => v) as (string | number)[]),
          id,
        );
      } catch (err) {
        if (String(err).includes('UNIQUE')) throw HttpError.conflict('That slug is already taken');
        throw err;
      }
    }
    res.json({ ok: true });
  });

  router.delete('/courses/:id', (req, res) => {
    const id = parseId(req.params.id);
    requireCourse(db, id);
    db.prepare('DELETE FROM courses WHERE id = ?').run(id);
    res.status(204).end();
  });

  router.post('/courses/:id/lessons', (req, res) => {
    const courseId = parseId(req.params.id);
    requireCourse(db, courseId);
    const body = parse(lessonSchema, req.body);
    const id = transaction(db, () => insertLesson(db, courseId, body));
    res.status(201).json({ id });
  });

  router.delete('/lessons/:id', (req, res) => {
    const result = db.prepare('DELETE FROM lessons WHERE id = ?').run(parseId(req.params.id));
    if (result.changes === 0) throw HttpError.notFound('Lesson not found');
    res.status(204).end();
  });

  router.get('/users', (_req, res) => {
    const users = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, u.level, u.xp, strftime('%Y-%m-%dT%H:%M:%SZ', u.created_at) AS createdAt,
                (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS enrollments,
                (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id) AS lessonsCompleted
           FROM users u ORDER BY u.created_at DESC, u.id DESC LIMIT 200`,
      )
      .all();
    res.json({ users });
  });

  return router;
}
