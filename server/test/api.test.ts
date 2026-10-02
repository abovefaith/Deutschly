import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import request from 'supertest';

process.env.NODE_ENV = 'test';
const { createApp } = await import('../src/app.ts');
const { openDatabase } = await import('../src/db/database.ts');
const { seedDatabase, DEMO_ADMIN, DEMO_STUDENT } = await import('../src/db/seed.ts');

function setup() {
  const db = openDatabase(':memory:');
  seedDatabase(db);
  return { db, app: createApp(db) };
}

async function login(app: ReturnType<typeof setup>['app'], email: string, password: string) {
  const res = await request(app).post('/api/auth/login').send({ email, password }).expect(200);
  return res.body.token as string;
}

describe('auth', () => {
  const { app } = setup();

  it('registers a new user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'Test@Example.com', password: 'Passw0rd!' })
      .expect(201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'test@example.com');
    assert.equal(res.body.user.role, 'student');
    assert.equal(res.body.user.password_hash, undefined);

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${res.body.token}`).expect(200);
    assert.equal(me.body.user.name, 'Test User');
  });

  it('rejects duplicate emails', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Again', email: 'test@example.com', password: 'Passw0rd!' })
      .expect(409);
  });

  it('validates registration input', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'not-an-email', password: 'short' })
      .expect(400);
    assert.ok(res.body.details.name);
    assert.ok(res.body.details.email);
    assert.ok(res.body.details.password);
  });

  it('rejects wrong passwords and bad tokens', async () => {
    await request(app).post('/api/auth/login').send({ email: DEMO_STUDENT.email, password: 'wrong' }).expect(401);
    await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'whatever1' }).expect(401);
    await request(app).get('/api/auth/me').set('Authorization', 'Bearer garbage').expect(401);
    await request(app).get('/api/auth/me').expect(401);
  });
});

describe('courses', () => {
  const { app } = setup();
  let token: string;
  before(async () => {
    token = await login(app, DEMO_STUDENT.email, DEMO_STUDENT.password);
  });

  it('lists published courses with filters', async () => {
    const all = await request(app).get('/api/courses').expect(200);
    assert.equal(all.body.courses.length, 6);
    assert.ok(all.body.courses.every((c: { enrolled: boolean }) => c.enrolled === false));

    const a1 = await request(app).get('/api/courses?level=A1').expect(200);
    assert.ok(a1.body.courses.length > 0);
    assert.ok(a1.body.courses.every((c: { level: string }) => c.level === 'A1'));

    const search = await request(app).get('/api/courses?q=business').expect(200);
    assert.equal(search.body.courses[0].slug, 'business-german');
  });

  it('includes enrollment progress when signed in', async () => {
    const res = await request(app).get('/api/courses').set('Authorization', `Bearer ${token}`).expect(200);
    const a1 = res.body.courses.find((c: { slug: string }) => c.slug === 'german-a1-first-steps');
    assert.equal(a1.enrolled, true);
    assert.deepEqual(a1.progress, { completedLessons: 2, totalLessons: 4, percent: 50 });
  });

  it('returns course details by slug with lesson completion', async () => {
    const res = await request(app)
      .get('/api/courses/german-a1-first-steps')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.equal(res.body.course.lessons.length, 4);
    assert.equal(res.body.course.lessons[0].completed, true);
    assert.equal(res.body.course.lessons[3].completed, false);
  });

  it('enrolls, lists enrollments and unenrolls', async () => {
    const course = (await request(app).get('/api/courses/business-german').expect(200)).body.course;
    await request(app).post(`/api/courses/${course.id}/enroll`).set('Authorization', `Bearer ${token}`).expect(201);
    await request(app).post(`/api/courses/${course.id}/enroll`).set('Authorization', `Bearer ${token}`).expect(200);

    const mine = await request(app).get('/api/enrollments').set('Authorization', `Bearer ${token}`).expect(200);
    const enrolled = mine.body.courses.find((c: { id: number }) => c.id === course.id);
    assert.equal(enrolled.nextLesson.id, course.lessons[0].id);

    await request(app).delete(`/api/courses/${course.id}/enroll`).set('Authorization', `Bearer ${token}`).expect(204);
    const after = await request(app).get('/api/enrollments').set('Authorization', `Bearer ${token}`).expect(200);
    assert.ok(!after.body.courses.some((c: { id: number }) => c.id === course.id));
  });

  it('only lets enrolled learners review', async () => {
    const culture = (await request(app).get('/api/courses/german-culture-etiquette')).body.course;
    await request(app)
      .post(`/api/courses/${culture.id}/reviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 5, comment: 'Great' })
      .expect(403);

    const a1 = (await request(app).get('/api/courses/german-a1-first-steps')).body.course;
    await request(app)
      .post(`/api/courses/${a1.id}/reviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 4, comment: 'Sehr gut!' })
      .expect(201);
    const reviews = await request(app).get(`/api/courses/${a1.id}/reviews`).expect(200);
    assert.ok(reviews.body.reviews.some((r: { comment: string }) => r.comment === 'Sehr gut!'));
  });

  it('returns 404 for unknown courses', async () => {
    await request(app).get('/api/courses/does-not-exist').expect(404);
  });
});

describe('lessons and quizzes', () => {
  const { app } = setup();
  let token: string;
  before(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Quiz Taker', email: 'quiz@example.com', password: 'Passw0rd!' });
    token = res.body.token;
  });

  it('never exposes quiz answers', async () => {
    const course = (await request(app).get('/api/courses/german-a1-first-steps')).body.course;
    const res = await request(app)
      .get(`/api/lessons/${course.lessons[0].id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.ok(res.body.lesson.questions.length > 0);
    for (const q of res.body.lesson.questions) {
      assert.equal(q.answerIndex, undefined);
      assert.equal(q.answer_index, undefined);
    }
    assert.ok(res.body.lesson.vocabulary.length > 0);
    assert.equal(res.body.lesson.previous, null);
    assert.equal(res.body.lesson.next.id, course.lessons[1].id);
  });

  it('requires a passing quiz to complete a lesson and awards XP once', async () => {
    const course = (await request(app).get('/api/courses/german-a1-first-steps')).body.course;
    const lessonId = course.lessons[0].id;
    const auth = { Authorization: `Bearer ${token}` };

    await request(app).post(`/api/lessons/${lessonId}/complete`).set(auth).expect(400);
    await request(app).post(`/api/lessons/${lessonId}/quiz`).set(auth).send({ answers: [0] }).expect(400);

    const failed = await request(app).post(`/api/lessons/${lessonId}/quiz`).set(auth).send({ answers: [0, 0, 1] });
    assert.equal(failed.body.passed, false);
    assert.equal(failed.body.xpEarned, 0);
    assert.equal(failed.body.results.length, 3);

    const correct = failed.body.results.map((r: { correctIndex: number }) => r.correctIndex);
    const passed = await request(app).post(`/api/lessons/${lessonId}/quiz`).set(auth).send({ answers: correct });
    assert.equal(passed.body.passed, true);
    assert.equal(passed.body.percent, 100);
    assert.equal(passed.body.xpEarned, 20);

    const again = await request(app).post(`/api/lessons/${lessonId}/quiz`).set(auth).send({ answers: correct });
    assert.equal(again.body.alreadyCompleted, true);
    assert.equal(again.body.xpEarned, 0);

    const stats = await request(app).get('/api/users/me/stats').set(auth).expect(200);
    assert.equal(stats.body.xp, 20);
    assert.equal(stats.body.streak, 1);
    assert.equal(stats.body.lessonsCompleted, 1);
    assert.equal(stats.body.quizzesTaken, 3);
    assert.equal(stats.body.weeklyActivity.length, 7);
    assert.equal(stats.body.weeklyActivity[6].xp, 20);
  });

  it('completes a course, grants the bonus and notifies the learner', async () => {
    const course = (await request(app).get('/api/courses/conversational-german')).body.course;
    const auth = { Authorization: `Bearer ${token}` };
    let last;
    for (const { id } of course.lessons) {
      const probe = await request(app)
        .post(`/api/lessons/${id}/quiz`)
        .set(auth)
        .send({ answers: Array(course.lessons.find((l: { id: number }) => l.id === id).questionCount).fill(0) });
      const answers = probe.body.results.map((r: { correctIndex: number }) => r.correctIndex);
      last = (await request(app).post(`/api/lessons/${id}/quiz`).set(auth).send({ answers })).body;
    }
    assert.equal(last.courseCompleted, true);
    assert.equal(last.xpEarned, 20 + 100);

    const notifications = await request(app).get('/api/notifications').set(auth).expect(200);
    assert.ok(notifications.body.notifications.some((n: { type: string }) => n.type === 'achievement'));
    assert.ok(notifications.body.unread >= 2);

    await request(app).post('/api/notifications/read-all').set(auth).expect(204);
    const after = await request(app).get('/api/notifications').set(auth);
    assert.equal(after.body.unread, 0);
  });

  it('builds flashcards from enrolled courses', async () => {
    const res = await request(app)
      .get('/api/practice/flashcards?limit=5')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.equal(res.body.cards.length, 5);
    assert.ok(res.body.cards[0].german);
  });
});

describe('streaks', () => {
  it('continues after yesterday and resets after a gap', async () => {
    const { db } = setup();
    const { recordActivity } = await import('../src/services/progress.ts');
    const { lastInsertRowid } = db
      .prepare("INSERT INTO users (name, email, password_hash) VALUES ('S', 's@example.com', 'x')")
      .run();
    const id = Number(lastInsertRowid);
    const streak = () => (db.prepare('SELECT streak, longest_streak FROM users WHERE id = ?').get(id) as { streak: number; longest_streak: number });

    recordActivity(db, id, 10, '2026-01-01');
    recordActivity(db, id, 10, '2026-01-01');
    assert.equal(streak().streak, 1);
    recordActivity(db, id, 10, '2026-01-02');
    recordActivity(db, id, 10, '2026-01-03');
    assert.equal(streak().streak, 3);
    recordActivity(db, id, 10, '2026-01-05');
    assert.deepEqual({ ...streak() }, { streak: 1, longest_streak: 3 });
  });
});

describe('admin', () => {
  const { app } = setup();
  let adminToken: string;
  let studentToken: string;
  before(async () => {
    adminToken = await login(app, DEMO_ADMIN.email, DEMO_ADMIN.password);
    studentToken = await login(app, DEMO_STUDENT.email, DEMO_STUDENT.password);
  });

  it('blocks students from admin routes', async () => {
    await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${studentToken}`).expect(403);
    await request(app).get('/api/admin/stats').expect(401);
  });

  it('returns platform stats', async () => {
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${adminToken}`).expect(200);
    assert.equal(res.body.totals.courses, 6);
    assert.ok(res.body.totals.students >= 1);
    assert.ok(res.body.popularCourses.length > 0);
  });

  it('creates a draft course with a lesson, publishes it and deletes it', async () => {
    const auth = { Authorization: `Bearer ${adminToken}` };
    const created = await request(app)
      .post('/api/admin/courses')
      .set(auth)
      .send({
        title: 'Österreichisches Deutsch',
        description: 'Learn the words that make Austrian German unique.',
        level: 'B1',
        category: 'Culture',
        instructor: 'Eva Gruber',
      })
      .expect(201);
    const id = created.body.id;

    // Drafts are hidden from the public catalog.
    await request(app).get(`/api/courses/${id}`).expect(404);
    await request(app).get(`/api/courses/${id}`).set(auth).expect(200);

    await request(app)
      .post(`/api/admin/courses/${id}/lessons`)
      .set(auth)
      .send({
        title: 'Food words',
        content: '## Paradeiser\n\nAustrians say **Paradeiser** for tomato.',
        vocabulary: [{ german: 'der Paradeiser', english: 'the tomato' }],
        questions: [{ prompt: 'Tomato in Austria?', options: ['Paradeiser', 'Tomate'], answerIndex: 0 }],
      })
      .expect(201);

    await request(app)
      .post(`/api/admin/courses/${id}/lessons`)
      .set(auth)
      .send({ title: 'Bad quiz', questions: [{ prompt: 'Huh?', options: ['a', 'b'], answerIndex: 5 }] })
      .expect(400);

    await request(app).patch(`/api/admin/courses/${id}`).set(auth).send({ isPublished: true }).expect(200);
    const published = await request(app).get('/api/courses/oesterreichisches-deutsch').expect(200);
    assert.equal(published.body.course.lessons.length, 1);

    await request(app).delete(`/api/admin/courses/${id}`).set(auth).expect(204);
    await request(app).get(`/api/courses/${id}`).set(auth).expect(404);
  });
});

describe('misc', () => {
  const { app } = setup();

  it('serves health, faq, leaderboard, word of the day and docs', async () => {
    await request(app).get('/api/health').expect(200);
    const faq = await request(app).get('/api/faq').expect(200);
    assert.ok(faq.body.faqs.length > 0);
    const board = await request(app).get('/api/leaderboard').expect(200);
    assert.equal(board.body.leaders[0].rank, 1);
    assert.ok(board.body.leaders[0].xp >= board.body.leaders[1].xp);
    const word = await request(app).get('/api/practice/word-of-the-day').expect(200);
    assert.ok(word.body.word.german);
    await request(app).get('/api/openapi.json').expect(200);
  });

  it('returns JSON 404s for unknown API routes', async () => {
    const res = await request(app).get('/api/nope').expect(404);
    assert.match(res.body.error, /not found/);
  });
});
