import type { Db } from '../db/database.ts';
import { transaction } from '../db/database.ts';

export const COURSE_COMPLETION_BONUS_XP = 100;
export const QUIZ_PASS_RATIO = 0.7;
const STREAK_MILESTONES = [3, 7, 14, 30, 100];

export function isoDay(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function previousDay(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return isoDay(d);
}

export function notify(db: Db, userId: number, title: string, message: string, type = 'info') {
  db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)').run(
    userId,
    title,
    message,
    type,
  );
}

/**
 * Awards XP and keeps the daily streak up to date. A streak continues when the
 * learner was active yesterday and resets when a day was skipped.
 */
export function recordActivity(db: Db, userId: number, xp: number, today = isoDay()) {
  const user = db
    .prepare('SELECT streak, longest_streak, last_active_date FROM users WHERE id = ?')
    .get(userId) as { streak: number; longest_streak: number; last_active_date: string | null } | undefined;
  if (!user) return;

  let streak = user.streak;
  if (user.last_active_date !== today) {
    streak = user.last_active_date === previousDay(today) ? streak + 1 : 1;
    if (STREAK_MILESTONES.includes(streak)) {
      notify(db, userId, `🔥 ${streak}-day streak!`, `You've studied ${streak} days in a row. Weiter so!`, 'streak');
    }
  }

  db.prepare(
    `UPDATE users
        SET xp = xp + ?, streak = ?, longest_streak = MAX(longest_streak, ?), last_active_date = ?
      WHERE id = ?`,
  ).run(xp, streak, streak, today, userId);

  db.prepare(
    `INSERT INTO daily_activity (user_id, day, xp) VALUES (?, ?, ?)
     ON CONFLICT (user_id, day) DO UPDATE SET xp = xp + excluded.xp`,
  ).run(userId, today, xp);
}

export interface CourseProgress {
  completedLessons: number;
  totalLessons: number;
  percent: number;
}

export function courseProgress(db: Db, userId: number, courseId: number): CourseProgress {
  const row = db
    .prepare(
      `SELECT COUNT(l.id) AS total, COUNT(lp.lesson_id) AS completed
         FROM lessons l
         LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
        WHERE l.course_id = ?`,
    )
    .get(userId, courseId) as { total: number; completed: number };
  return {
    completedLessons: row.completed,
    totalLessons: row.total,
    percent: row.total ? Math.round((row.completed / row.total) * 100) : 0,
  };
}

export function enroll(db: Db, userId: number, courseId: number): boolean {
  const result = db
    .prepare('INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)')
    .run(userId, courseId);
  return result.changes > 0;
}

export interface CompletionResult {
  alreadyCompleted: boolean;
  xpEarned: number;
  courseCompleted: boolean;
}

/**
 * Marks a lesson complete for a learner (enrolling them if needed), awards XP
 * on first completion and handles the course-completion bonus.
 */
export function completeLesson(db: Db, userId: number, lessonId: number, score?: number): CompletionResult {
  return transaction(db, () => {
    const lesson = db.prepare('SELECT id, course_id, xp_reward FROM lessons WHERE id = ?').get(lessonId) as
      | { id: number; course_id: number; xp_reward: number }
      | undefined;
    if (!lesson) throw new Error(`Lesson ${lessonId} not found`);

    enroll(db, userId, lesson.course_id);

    const existing = db
      .prepare('SELECT best_score FROM lesson_progress WHERE user_id = ? AND lesson_id = ?')
      .get(userId, lessonId) as { best_score: number | null } | undefined;

    if (existing) {
      if (score !== undefined && (existing.best_score === null || score > existing.best_score)) {
        db.prepare('UPDATE lesson_progress SET best_score = ? WHERE user_id = ? AND lesson_id = ?').run(
          score,
          userId,
          lessonId,
        );
      }
      return { alreadyCompleted: true, xpEarned: 0, courseCompleted: false };
    }

    db.prepare('INSERT INTO lesson_progress (user_id, lesson_id, best_score) VALUES (?, ?, ?)').run(
      userId,
      lessonId,
      score ?? null,
    );

    let xpEarned = lesson.xp_reward;
    const progress = courseProgress(db, userId, lesson.course_id);
    const courseCompleted = progress.completedLessons === progress.totalLessons;

    if (courseCompleted) {
      xpEarned += COURSE_COMPLETION_BONUS_XP;
      db.prepare(
        "UPDATE enrollments SET completed_at = datetime('now') WHERE user_id = ? AND course_id = ? AND completed_at IS NULL",
      ).run(userId, lesson.course_id);
      const course = db.prepare('SELECT title FROM courses WHERE id = ?').get(lesson.course_id) as { title: string };
      notify(
        db,
        userId,
        '🎓 Course completed!',
        `Herzlichen Glückwunsch! You finished "${course.title}" and earned ${COURSE_COMPLETION_BONUS_XP} bonus XP.`,
        'achievement',
      );
    }

    recordActivity(db, userId, xpEarned);
    return { alreadyCompleted: false, xpEarned, courseCompleted };
  });
}
