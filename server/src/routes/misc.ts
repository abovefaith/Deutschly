import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../db/database.ts';
import { currentUser, optionalAuth, requireAuth } from '../middleware/auth.ts';
import { parse, parseId } from '../middleware/errors.ts';
import { isoDay } from '../services/progress.ts';

interface VocabRow {
  id: number;
  german: string;
  english: string;
  example: string | null;
  lessonTitle: string;
  courseTitle: string;
}

const VOCAB_SELECT = `
  SELECT v.id, v.german, v.english, v.example, l.title AS lessonTitle, c.title AS courseTitle
    FROM vocabulary v
    JOIN lessons l ON l.id = v.lesson_id
    JOIN courses c ON c.id = l.course_id`;

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const flashcardQuery = z.object({
  courseId: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export function practiceRouter(db: Db): Router {
  const router = Router();

  /** Vocabulary from the learner's enrolled courses, shuffled into a review deck. */
  router.get('/flashcards', requireAuth, (req, res) => {
    const user = currentUser(req);
    const query = parse(flashcardQuery, req.query);
    const rows = db
      .prepare(
        `${VOCAB_SELECT}
           JOIN enrollments e ON e.course_id = c.id AND e.user_id = :userId
          WHERE (:courseId IS NULL OR c.id = :courseId)`,
      )
      .all({ userId: user.id, courseId: query.courseId ?? null }) as unknown as VocabRow[];
    res.json({ cards: shuffle(rows).slice(0, query.limit) });
  });

  /** Same word for everyone on a given day, rotating through the whole vocabulary. */
  router.get('/word-of-the-day', (_req, res) => {
    const words = db.prepare(`${VOCAB_SELECT} WHERE c.is_published = 1 ORDER BY v.id`).all() as unknown as VocabRow[];
    if (words.length === 0) {
      res.json({ word: null });
      return;
    }
    const dayNumber = Math.floor(Date.parse(isoDay()) / 86_400_000);
    res.json({ word: words[dayNumber % words.length] });
  });

  return router;
}

export function notificationsRouter(db: Db): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', (req, res) => {
    const user = currentUser(req);
    const notifications = db
      .prepare(
        `SELECT id, title, message, type, is_read AS isRead, strftime('%Y-%m-%dT%H:%M:%SZ', created_at) AS createdAt
           FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 100`,
      )
      .all(user.id) as { isRead: number }[];
    const unread = notifications.filter((n) => !n.isRead).length;
    res.json({
      unread,
      notifications: notifications.map((n) => ({ ...n, isRead: Boolean(n.isRead) })),
    });
  });

  router.post('/read-all', (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(currentUser(req).id);
    res.status(204).end();
  });

  router.patch('/:id/read', (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(
      parseId(req.params.id),
      currentUser(req).id,
    );
    res.status(204).end();
  });

  router.delete('/:id', (req, res) => {
    db.prepare('DELETE FROM notifications WHERE id = ? AND user_id = ?').run(
      parseId(req.params.id),
      currentUser(req).id,
    );
    res.status(204).end();
  });

  return router;
}

export function faqRouter(db: Db): Router {
  const router = Router();
  router.get('/', (_req, res) => {
    res.json({ faqs: db.prepare('SELECT id, question, answer FROM faqs ORDER BY position, id').all() });
  });
  return router;
}

// Streaks lapse when a learner skipped yesterday, even if the stored value hasn't been reset yet.
const LIVE_STREAK = "CASE WHEN last_active_date >= date('now', '-1 day') THEN streak ELSE 0 END AS streak";

export function leaderboardRouter(db: Db): Router {
  const router = Router();
  router.get('/', optionalAuth, (req, res) => {
    const leaders = db
      .prepare(
        `SELECT id, name, level, xp, ${LIVE_STREAK},
                RANK() OVER (ORDER BY xp DESC) AS rank
           FROM users WHERE role = 'student' ORDER BY xp DESC, id LIMIT 20`,
      )
      .all() as { id: number }[];
    let me = null;
    if (req.user) {
      me =
        db
          .prepare(
            `SELECT * FROM (
               SELECT id, name, level, xp, ${LIVE_STREAK}, RANK() OVER (ORDER BY xp DESC) AS rank
                 FROM users WHERE role = 'student'
             ) WHERE id = ?`,
          )
          .get(req.user.id) ?? null;
    }
    res.json({ leaders: leaders.map((l) => ({ ...l, isMe: l.id === req.user?.id })), me });
  });
  return router;
}
