import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../db/database.ts';
import { HttpError } from '../http-error.ts';
import { currentUser, optionalAuth, requireAuth, type AuthUser } from '../middleware/auth.ts';
import { parse, parseId } from '../middleware/errors.ts';
import { courseProgress, enroll } from '../services/progress.ts';

export interface CourseRow {
  id: number;
  slug: string;
  title: string;
  description: string;
  level: string;
  category: string;
  image: string;
  instructor: string;
  is_published: number;
  created_at: string;
}

interface CourseListRow extends CourseRow {
  lesson_count: number;
  duration_minutes: number | null;
  student_count: number;
  rating: number | null;
  review_count: number;
}

const COURSE_LIST_SQL = `
  SELECT c.*,
         (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count,
         (SELECT SUM(duration_minutes) FROM lessons l WHERE l.course_id = c.id) AS duration_minutes,
         (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
         (SELECT ROUND(AVG(rating), 1) FROM reviews r WHERE r.course_id = c.id) AS rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.course_id = c.id) AS review_count
    FROM courses c`;

export function serializeCourse(db: Db, row: CourseListRow, user?: AuthUser) {
  const base = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    level: row.level,
    category: row.category,
    image: row.image,
    instructor: row.instructor,
    isPublished: Boolean(row.is_published),
    lessonCount: row.lesson_count,
    durationMinutes: row.duration_minutes ?? 0,
    studentCount: row.student_count,
    rating: row.rating,
    reviewCount: row.review_count,
    enrolled: false,
    progress: null as ReturnType<typeof courseProgress> | null,
  };
  if (user) {
    base.enrolled = Boolean(
      db.prepare('SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ?').get(user.id, row.id),
    );
    if (base.enrolled) base.progress = courseProgress(db, user.id, row.id);
  }
  return base;
}

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  level: z.string().trim().max(5).optional(),
  category: z.string().trim().max(50).optional(),
});

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).default(''),
});

/** Finds a course by numeric id or slug; unpublished courses are only visible to admins. */
function findCourse(db: Db, idOrSlug: string, user?: AuthUser): CourseListRow {
  const byId = /^\d+$/.test(idOrSlug);
  const row = db.prepare(`${COURSE_LIST_SQL} WHERE ${byId ? 'c.id' : 'c.slug'} = ?`).get(
    byId ? Number(idOrSlug) : idOrSlug,
  ) as CourseListRow | undefined;
  if (!row || (!row.is_published && user?.role !== 'admin')) throw HttpError.notFound('Course not found');
  return row;
}

export function coursesRouter(db: Db): Router {
  const router = Router();

  router.get('/', optionalAuth, (req, res) => {
    const query = parse(listQuerySchema, req.query);
    const where = ['c.is_published = 1'];
    const params: Record<string, string> = {};
    if (query.q) {
      where.push('(c.title LIKE :q OR c.description LIKE :q OR c.category LIKE :q)');
      params.q = `%${query.q}%`;
    }
    if (query.level) {
      where.push('c.level = :level');
      params.level = query.level;
    }
    if (query.category) {
      where.push('c.category = :category');
      params.category = query.category;
    }
    const rows = db
      .prepare(`${COURSE_LIST_SQL} WHERE ${where.join(' AND ')} ORDER BY c.level, c.id`)
      .all(params) as unknown as CourseListRow[];
    res.json({ courses: rows.map((row) => serializeCourse(db, row, req.user)) });
  });

  router.get('/:idOrSlug', optionalAuth, (req, res) => {
    const row = findCourse(db, String(req.params.idOrSlug), req.user);
    const userId = req.user?.id ?? 0;
    const lessons = db
      .prepare(
        `SELECT l.id, l.position, l.title, l.summary, l.duration_minutes, l.xp_reward,
                (l.video_url IS NOT NULL) AS has_video,
                (SELECT COUNT(*) FROM questions q WHERE q.lesson_id = l.id) AS question_count,
                lp.completed_at, lp.best_score
           FROM lessons l
           LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
          WHERE l.course_id = ?
          ORDER BY l.position`,
      )
      .all(userId, row.id) as {
      id: number;
      position: number;
      title: string;
      summary: string;
      duration_minutes: number;
      xp_reward: number;
      has_video: number;
      question_count: number;
      completed_at: string | null;
      best_score: number | null;
    }[];

    res.json({
      course: {
        ...serializeCourse(db, row, req.user),
        lessons: lessons.map((l) => ({
          id: l.id,
          position: l.position,
          title: l.title,
          summary: l.summary,
          durationMinutes: l.duration_minutes,
          xpReward: l.xp_reward,
          hasVideo: Boolean(l.has_video),
          questionCount: l.question_count,
          completed: Boolean(l.completed_at),
          bestScore: l.best_score,
        })),
      },
    });
  });

  router.post('/:id/enroll', requireAuth, (req, res) => {
    const user = currentUser(req);
    const course = findCourse(db, String(parseId(req.params.id)), user);
    const created = enroll(db, user.id, course.id);
    res.status(created ? 201 : 200).json({ enrolled: true, progress: courseProgress(db, user.id, course.id) });
  });

  router.delete('/:id/enroll', requireAuth, (req, res) => {
    const user = currentUser(req);
    db.prepare('DELETE FROM enrollments WHERE user_id = ? AND course_id = ?').run(user.id, parseId(req.params.id));
    res.status(204).end();
  });

  router.get('/:id/reviews', (req, res) => {
    const reviews = db
      .prepare(
        `SELECT r.id, r.rating, r.comment, strftime('%Y-%m-%dT%H:%M:%SZ', r.created_at) AS createdAt, u.name AS author, u.id AS userId
           FROM reviews r JOIN users u ON u.id = r.user_id
          WHERE r.course_id = ?
          ORDER BY r.created_at DESC, r.id DESC
          LIMIT 50`,
      )
      .all(parseId(req.params.id));
    res.json({ reviews });
  });

  router.post('/:id/reviews', requireAuth, (req, res) => {
    const user = currentUser(req);
    const courseId = parseId(req.params.id);
    const body = parse(reviewSchema, req.body);
    const enrolled = db.prepare('SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ?').get(user.id, courseId);
    if (!enrolled) throw HttpError.forbidden('Enroll in the course before leaving a review');
    db.prepare(
      `INSERT INTO reviews (user_id, course_id, rating, comment) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id, course_id)
       DO UPDATE SET rating = excluded.rating, comment = excluded.comment, created_at = datetime('now')`,
    ).run(user.id, courseId, body.rating, body.comment);
    res.status(201).json({ ok: true });
  });

  return router;
}

/** Courses the signed-in learner is enrolled in, with progress and the next lesson to take. */
export function enrollmentsRouter(db: Db): Router {
  const router = Router();
  router.get('/', requireAuth, (req, res) => {
    const user = currentUser(req);
    const rows = db
      .prepare(
        `${COURSE_LIST_SQL}
           JOIN enrollments e ON e.course_id = c.id AND e.user_id = ?
          ORDER BY e.completed_at IS NOT NULL, e.enrolled_at DESC`,
      )
      .all(user.id) as unknown as CourseListRow[];

    const nextLessonStmt = db.prepare(
      `SELECT l.id, l.title FROM lessons l
        WHERE l.course_id = ?
          AND NOT EXISTS (SELECT 1 FROM lesson_progress lp WHERE lp.lesson_id = l.id AND lp.user_id = ?)
        ORDER BY l.position LIMIT 1`,
    );

    res.json({
      courses: rows.map((row) => ({
        ...serializeCourse(db, row, user),
        nextLesson: (nextLessonStmt.get(row.id, user.id) as { id: number; title: string } | undefined) ?? null,
      })),
    });
  });
  return router;
}
