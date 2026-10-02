import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import type { Db } from '../db/database.ts';
import { config } from '../config.ts';
import { HttpError } from '../http-error.ts';
import { currentUser, requireAuth, signToken, type Role } from '../middleware/auth.ts';
import { parse } from '../middleware/errors.ts';
import { isoDay, notify } from '../services/progress.ts';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  level: string;
  daily_goal: number;
  xp: number;
  streak: number;
  longest_streak: number;
  last_active_date: string | null;
  created_at: string;
}

/** The streak only counts if the learner was active today or yesterday. */
function liveStreak(user: UserRow): number {
  if (!user.last_active_date) return 0;
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  return user.last_active_date >= isoDay(yesterday) ? user.streak : 0;
}

export function toPublicUser(user: UserRow) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    level: user.level,
    dailyGoal: user.daily_goal,
    xp: user.xp,
    streak: liveStreak(user),
    longestStreak: user.longest_streak,
    lastActiveDate: user.last_active_date,
    createdAt: `${user.created_at.replace(' ', 'T')}Z`,
  };
}

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.email('Enter a valid email address').trim().toLowerCase(),
  password,
  level: z.enum(LEVELS).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    level: z.enum(LEVELS),
    dailyGoal: z.number().int().min(5).max(240),
  })
  .partial();

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: password,
});

/** Compared against when the email is unknown so both paths take similar time. */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

export function getUser(db: Db, id: number): UserRow {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  if (!user) throw HttpError.unauthorized('Account no longer exists');
  return user;
}

export function authRouter(db: Db): Router {
  const router = Router();

  // Throttle credential endpoints only; /me is called routinely by the app.
  const credentialLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => config.isTest,
    message: { error: 'Too many attempts, please try again in a few minutes' },
  });

  router.post('/register', credentialLimiter, async (req, res) => {
    const body = parse(registerSchema, req.body);
    const exists = db.prepare('SELECT 1 FROM users WHERE email = ?').get(body.email);
    if (exists) throw HttpError.conflict('An account with this email already exists');

    const hash = await bcrypt.hash(body.password, 10);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users (name, email, password_hash, level) VALUES (?, ?, ?, ?)')
      .run(body.name, body.email, hash, body.level ?? 'A1');
    const user = getUser(db, Number(lastInsertRowid));

    notify(
      db,
      user.id,
      'Willkommen bei Deutschly! 👋',
      'Start with "German A1: First Steps" to learn greetings, numbers and your first sentences.',
      'welcome',
    );

    res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
  });

  router.post('/login', credentialLimiter, async (req, res) => {
    const body = parse(loginSchema, req.body);
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(body.email) as UserRow | undefined;
    // Compare against a dummy hash when the user doesn't exist to keep timing uniform.
    const ok = await bcrypt.compare(body.password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) throw HttpError.unauthorized('Invalid email or password');
    res.json({ token: signToken(user), user: toPublicUser(user) });
  });

  router.get('/me', requireAuth, (req, res) => {
    res.json({ user: toPublicUser(getUser(db, currentUser(req).id)) });
  });

  return router;
}

export function usersRouter(db: Db): Router {
  const router = Router();
  router.use(requireAuth);

  router.patch('/me', (req, res) => {
    const { id } = currentUser(req);
    const body = parse(updateProfileSchema, req.body);
    const user = getUser(db, id);
    db.prepare('UPDATE users SET name = ?, level = ?, daily_goal = ? WHERE id = ?').run(
      body.name ?? user.name,
      body.level ?? user.level,
      body.dailyGoal ?? user.daily_goal,
      id,
    );
    res.json({ user: toPublicUser(getUser(db, id)) });
  });

  router.post('/me/password', async (req, res) => {
    const { id } = currentUser(req);
    const body = parse(changePasswordSchema, req.body);
    const user = getUser(db, id);
    if (!(await bcrypt.compare(body.currentPassword, user.password_hash))) {
      throw HttpError.badRequest('Current password is incorrect', { currentPassword: 'Incorrect password' });
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await bcrypt.hash(body.newPassword, 10), id);
    res.status(204).end();
  });

  router.get('/me/stats', (req, res) => {
    const { id } = currentUser(req);
    const user = getUser(db, id);

    const counts = db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM lesson_progress WHERE user_id = :id) AS lessonsCompleted,
           (SELECT COUNT(*) FROM enrollments WHERE user_id = :id) AS coursesEnrolled,
           (SELECT COUNT(*) FROM enrollments WHERE user_id = :id AND completed_at IS NOT NULL) AS coursesCompleted,
           (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = :id) AS quizzesTaken,
           (SELECT ROUND(AVG(score * 100.0 / total)) FROM quiz_attempts WHERE user_id = :id) AS averageQuizScore,
           (SELECT COUNT(*) FROM vocabulary v JOIN lesson_progress lp ON lp.lesson_id = v.lesson_id
             WHERE lp.user_id = :id) AS wordsLearned`,
      )
      .get({ id }) as Record<string, number | null>;

    // Last 7 days of XP, oldest first, including days with no activity.
    const days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      days.push(isoDay(d));
    }
    const rows = db
      .prepare('SELECT day, xp FROM daily_activity WHERE user_id = ? AND day >= ?')
      .all(id, days[0]) as { day: string; xp: number }[];
    const byDay = new Map(rows.map((r) => [r.day, r.xp]));
    const weeklyActivity = days.map((day) => ({ day, xp: byDay.get(day) ?? 0 }));

    res.json({
      xp: user.xp,
      streak: toPublicUser(user).streak,
      longestStreak: user.longest_streak,
      lessonsCompleted: counts.lessonsCompleted ?? 0,
      coursesEnrolled: counts.coursesEnrolled ?? 0,
      coursesCompleted: counts.coursesCompleted ?? 0,
      quizzesTaken: counts.quizzesTaken ?? 0,
      averageQuizScore: counts.averageQuizScore,
      wordsLearned: counts.wordsLearned ?? 0,
      weeklyActivity,
    });
  });

  return router;
}
