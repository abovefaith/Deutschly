import bcrypt from 'bcryptjs';
import type { Db } from './database.ts';
import { transaction } from './database.ts';
import { insertCourse, insertLesson } from '../routes/admin.ts';
import { isoDay } from '../services/progress.ts';
import { seedCourses, seedFaqs } from './seed-data.ts';

export const DEMO_STUDENT = { email: 'demo@deutschly.app', password: 'Demo1234', name: 'Jerel' };
export const DEMO_ADMIN = { email: 'admin@deutschly.app', password: 'Admin1234', name: 'Admin' };

const LEARNERS = [
  { name: 'Lukas Bauer', level: 'B1', xp: 1240, streak: 21, courses: [0, 1, 2, 4] },
  { name: 'Priya Sharma', level: 'A2', xp: 860, streak: 12, courses: [0, 1, 3] },
  { name: 'Mia Fischer', level: 'A2', xp: 540, streak: 5, courses: [0, 3, 5] },
  { name: 'Wanjiru Kamau', level: 'A1', xp: 310, streak: 2, courses: [0, 3] },
  { name: 'Chen Wei', level: 'A1', xp: 95, streak: 1, courses: [0] },
];

const REVIEWS = [
  { learner: 0, course: 0, rating: 5, comment: 'Super clear explanations. The der/die/das tips finally made it click!' },
  { learner: 1, course: 0, rating: 5, comment: 'Perfect for beginners. Short lessons I can do on my commute.' },
  { learner: 2, course: 0, rating: 4, comment: 'Great start, would love even more audio practice.' },
  { learner: 1, course: 1, rating: 5, comment: 'The Perfekt lesson is the best explanation I have seen.' },
  { learner: 0, course: 2, rating: 4, comment: 'Dense but very useful. TeKaMoLo is a life saver.' },
  { learner: 2, course: 3, rating: 5, comment: 'Used the café phrases in Munich last week – it worked!' },
  { learner: 3, course: 3, rating: 4, comment: 'Practical and fun.' },
  { learner: 0, course: 4, rating: 5, comment: 'Helped me prepare for my interview in Frankfurt.' },
  { learner: 2, course: 5, rating: 5, comment: 'Now I finally understand Pfand and Ruhezeit 😄' },
];

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return isoDay(d);
}

function seedContent(db: Db) {
  for (const course of seedCourses) {
    const courseId = insertCourse(db, { ...course, isPublished: true });
    for (const l of course.lessons) insertLesson(db, courseId, l);
  }
  const faqStmt = db.prepare('INSERT INTO faqs (question, answer, position) VALUES (?, ?, ?)');
  seedFaqs.forEach((f, i) => faqStmt.run(f.question, f.answer, i));
}

function lessonIds(db: Db, courseId: number): number[] {
  return (db.prepare('SELECT id FROM lessons WHERE course_id = ? ORDER BY position').all(courseId) as { id: number }[]).map(
    (r) => r.id,
  );
}

function seedUsers(db: Db) {
  const courseIds = (db.prepare('SELECT id FROM courses ORDER BY id').all() as { id: number }[]).map((r) => r.id);
  const insertUser = db.prepare(
    `INSERT INTO users (name, email, password_hash, role, level, xp, streak, longest_streak, last_active_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertEnrollment = db.prepare(
    'INSERT INTO enrollments (user_id, course_id, enrolled_at, completed_at) VALUES (?, ?, ?, ?)',
  );
  const insertProgress = db.prepare(
    'INSERT INTO lesson_progress (user_id, lesson_id, completed_at, best_score) VALUES (?, ?, ?, ?)',
  );
  const insertAttempt = db.prepare(
    'INSERT INTO quiz_attempts (user_id, lesson_id, score, total, created_at) VALUES (?, ?, ?, ?, ?)',
  );
  const questionCount = db.prepare('SELECT COUNT(*) AS n FROM questions WHERE lesson_id = ?');
  /** Records a lesson as passed, with the quiz attempt that passed it. */
  const completeLesson = (userId: number, lessonId: number, completedAt: string, percent: number) => {
    const { n } = questionCount.get(lessonId) as { n: number };
    insertProgress.run(userId, lessonId, completedAt, percent);
    if (n > 0) insertAttempt.run(userId, lessonId, Math.round((percent / 100) * n), n, completedAt);
  };
  const insertActivity = db.prepare('INSERT INTO daily_activity (user_id, day, xp) VALUES (?, ?, ?)');
  const insertNotification = db.prepare(
    'INSERT INTO notifications (user_id, title, message, type, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  );

  // Admin
  insertUser.run(
    DEMO_ADMIN.name,
    DEMO_ADMIN.email,
    bcrypt.hashSync(DEMO_ADMIN.password, 10),
    'admin',
    'C2',
    0,
    0,
    0,
    null,
    `${daysAgo(60)} 09:00:00`,
  );

  // Simulated learners so the leaderboard, reviews and admin stats have data.
  const learnerIds = LEARNERS.map((l, i) => {
    const { lastInsertRowid } = insertUser.run(
      l.name,
      `${l.name.split(' ')[0].toLowerCase()}@example.com`,
      bcrypt.hashSync('Learner1234', 8),
      'student',
      l.level,
      l.xp,
      l.streak,
      l.streak,
      daysAgo(0),
      `${daysAgo(50 - i * 8)} 10:00:00`,
    );
    const userId = Number(lastInsertRowid);
    for (const [ci, courseIndex] of l.courses.entries()) {
      const courseId = courseIds[courseIndex];
      const lessons = lessonIds(db, courseId);
      // Earlier enrollments are further along.
      const done = ci === 0 ? lessons.length : Math.max(1, lessons.length - ci);
      const finished = done === lessons.length;
      insertEnrollment.run(userId, courseId, `${daysAgo(40 - ci)} 10:00:00`, finished ? `${daysAgo(10)} 18:00:00` : null);
      lessons
        .slice(0, done)
        .forEach((lessonId, li) => completeLesson(userId, lessonId, `${daysAgo(30 - li)} 18:00:00`, li % 3 === 1 ? 67 : 100));
    }
    for (let d = 0; d < Math.min(l.streak, 7); d++) insertActivity.run(userId, daysAgo(d), 20 + ((d * 17) % 40));
    return userId;
  });

  const insertReview = db.prepare(
    'INSERT INTO reviews (user_id, course_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)',
  );
  REVIEWS.forEach((r, i) =>
    insertReview.run(learnerIds[r.learner], courseIds[r.course], r.rating, r.comment, `${daysAgo(20 - i)} 12:00:00`),
  );

  // Demo student: part-way through two courses with a 3-day streak that is still alive.
  const { lastInsertRowid } = insertUser.run(
    DEMO_STUDENT.name,
    DEMO_STUDENT.email,
    bcrypt.hashSync(DEMO_STUDENT.password, 10),
    'student',
    'A1',
    0,
    3,
    4,
    daysAgo(1),
    `${daysAgo(14)} 08:30:00`,
  );
  const demoId = Number(lastInsertRowid);
  const a1 = lessonIds(db, courseIds[0]);
  const conversation = lessonIds(db, courseIds[3]);
  insertEnrollment.run(demoId, courseIds[0], `${daysAgo(6)} 08:30:00`, null);
  insertEnrollment.run(demoId, courseIds[3], `${daysAgo(3)} 19:00:00`, null);
  completeLesson(demoId, a1[0], `${daysAgo(3)} 08:45:00`, 100);
  completeLesson(demoId, a1[1], `${daysAgo(2)} 09:10:00`, 67);
  completeLesson(demoId, conversation[0], `${daysAgo(1)} 19:20:00`, 100);
  const demoActivity = [
    [daysAgo(5), 20],
    [daysAgo(3), 20],
    [daysAgo(2), 20],
    [daysAgo(1), 20],
  ] as const;
  for (const [day, xp] of demoActivity) insertActivity.run(demoId, day, xp);
  db.prepare('UPDATE users SET xp = ? WHERE id = ?').run(
    demoActivity.reduce((sum, [, xp]) => sum + xp, 0),
    demoId,
  );

  insertNotification.run(
    demoId,
    'Willkommen bei Deutschly! 👋',
    'Start with "German A1: First Steps" to learn greetings, numbers and your first sentences.',
    'welcome',
    1,
    `${daysAgo(6)} 08:30:00`,
  );
  insertNotification.run(
    demoId,
    '🔥 3-day streak!',
    "You've studied 3 days in a row. Weiter so!",
    'streak',
    0,
    `${daysAgo(1)} 19:21:00`,
  );
  insertNotification.run(
    demoId,
    'New course: Business German',
    'Ready for the office? Learn to write formal emails and ace job interviews in German.',
    'course',
    0,
    `${daysAgo(0)} 07:00:00`,
  );
}

/** Seeds courses and demo accounts into an empty database. Safe to call on every start. */
export function seedDatabase(db: Db, { withDemoUsers = true } = {}) {
  transaction(db, () => {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM courses').get() as { count: number };
    if (count === 0) seedContent(db);
    const { users } = db.prepare('SELECT COUNT(*) AS users FROM users').get() as { users: number };
    if (withDemoUsers && users === 0) seedUsers(db);
  });
}
