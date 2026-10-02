// OpenAPI 3 description of the Deutschly API, served at /api/docs.

const json = (schema: object) => ({ 'application/json': { schema } });
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const ok = (description: string, schema?: object) => ({
  description,
  ...(schema ? { content: json(schema) } : {}),
});
const idParam = (name = 'id') => ({ name, in: 'path', required: true, schema: { type: 'integer' } });
const auth = [{ bearerAuth: [] }];
const errors = {
  400: { $ref: '#/components/responses/BadRequest' },
  401: { $ref: '#/components/responses/Unauthorized' },
};

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Deutschly API',
    version: '1.0.0',
    description:
      'REST API for Deutschly, a German language learning platform. Sign in with `POST /auth/login` ' +
      '(demo: demo@deutschly.app / Demo1234, admin: admin@deutschly.app / Admin1234), then click **Authorize** and paste the token.',
  },
  servers: [{ url: '/api' }],
  tags: [
    { name: 'Auth' },
    { name: 'Users' },
    { name: 'Courses' },
    { name: 'Lessons' },
    { name: 'Practice' },
    { name: 'Notifications' },
    { name: 'Community' },
    { name: 'Admin' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    responses: {
      BadRequest: { description: 'Validation failed', content: json(ref('Error')) },
      Unauthorized: { description: 'Missing or invalid token', content: json(ref('Error')) },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: { error: { type: 'string' }, details: { type: 'object', additionalProperties: true } },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string', enum: ['student', 'admin'] },
          level: { type: 'string', example: 'A1' },
          dailyGoal: { type: 'integer', description: 'Target XP per day' },
          xp: { type: 'integer' },
          streak: { type: 'integer' },
          longestStreak: { type: 'integer' },
        },
      },
      AuthResponse: { type: 'object', properties: { token: { type: 'string' }, user: ref('User') } },
      Progress: {
        type: 'object',
        properties: {
          completedLessons: { type: 'integer' },
          totalLessons: { type: 'integer' },
          percent: { type: 'integer' },
        },
      },
      Course: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          slug: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          level: { type: 'string' },
          category: { type: 'string' },
          image: { type: 'string' },
          instructor: { type: 'string' },
          lessonCount: { type: 'integer' },
          durationMinutes: { type: 'integer' },
          studentCount: { type: 'integer' },
          rating: { type: 'number', nullable: true },
          reviewCount: { type: 'integer' },
          enrolled: { type: 'boolean' },
          progress: { ...ref('Progress'), nullable: true },
        },
      },
      CourseInput: {
        type: 'object',
        required: ['title', 'description', 'level', 'category', 'instructor'],
        properties: {
          title: { type: 'string' },
          slug: { type: 'string' },
          description: { type: 'string' },
          level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
          category: { type: 'string' },
          image: { type: 'string' },
          instructor: { type: 'string' },
          isPublished: { type: 'boolean' },
        },
      },
      LessonInput: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          content: { type: 'string', description: 'Markdown' },
          videoUrl: { type: 'string', nullable: true },
          durationMinutes: { type: 'integer' },
          xpReward: { type: 'integer' },
          vocabulary: {
            type: 'array',
            items: {
              type: 'object',
              properties: { german: { type: 'string' }, english: { type: 'string' }, example: { type: 'string' } },
            },
          },
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                prompt: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                answerIndex: { type: 'integer' },
                explanation: { type: 'string' },
              },
            },
          },
        },
      },
      QuizResult: {
        type: 'object',
        properties: {
          score: { type: 'integer' },
          total: { type: 'integer' },
          percent: { type: 'integer' },
          passed: { type: 'boolean' },
          xpEarned: { type: 'integer' },
          courseCompleted: { type: 'boolean' },
          results: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                questionId: { type: 'integer' },
                correct: { type: 'boolean' },
                correctIndex: { type: 'integer' },
                explanation: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': { get: { tags: ['Auth'], summary: 'Health check', responses: { 200: ok('API is up') } } },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Create a student account',
        requestBody: {
          required: true,
          content: json({
            type: 'object',
            required: ['name', 'email', 'password'],
            properties: {
              name: { type: 'string' },
              email: { type: 'string' },
              password: { type: 'string', description: 'Min. 8 chars, at least one letter and one number' },
              level: { type: 'string' },
            },
          }),
        },
        responses: { 201: ok('Account created', ref('AuthResponse')), 409: ok('Email already registered'), ...errors },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in',
        requestBody: {
          required: true,
          content: json({
            type: 'object',
            required: ['email', 'password'],
            properties: {
              email: { type: 'string', example: 'demo@deutschly.app' },
              password: { type: 'string', example: 'Demo1234' },
            },
          }),
        },
        responses: { 200: ok('Signed in', ref('AuthResponse')), ...errors },
      },
    },
    '/auth/me': {
      get: { tags: ['Auth'], summary: 'Current user', security: auth, responses: { 200: ok('Current user'), ...errors } },
    },
    '/users/me': {
      patch: {
        tags: ['Users'],
        summary: 'Update profile',
        security: auth,
        requestBody: {
          content: json({
            type: 'object',
            properties: { name: { type: 'string' }, level: { type: 'string' }, dailyGoal: { type: 'integer' } },
          }),
        },
        responses: { 200: ok('Updated user'), ...errors },
      },
    },
    '/users/me/password': {
      post: {
        tags: ['Users'],
        summary: 'Change password',
        security: auth,
        requestBody: {
          content: json({
            type: 'object',
            properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string' } },
          }),
        },
        responses: { 204: ok('Password changed'), ...errors },
      },
    },
    '/users/me/stats': {
      get: {
        tags: ['Users'],
        summary: 'Learning statistics incl. last 7 days of XP',
        security: auth,
        responses: { 200: ok('Stats'), ...errors },
      },
    },
    '/courses': {
      get: {
        tags: ['Courses'],
        summary: 'Course catalog',
        description: 'Optional auth: when signed in, each course includes enrollment status and progress.',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'level', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: ok('Courses', { type: 'object', properties: { courses: { type: 'array', items: ref('Course') } } }),
        },
      },
    },
    '/courses/{idOrSlug}': {
      get: {
        tags: ['Courses'],
        summary: 'Course details with lessons',
        parameters: [{ name: 'idOrSlug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: ok('Course'), 404: ok('Not found') },
      },
    },
    '/courses/{id}/enroll': {
      post: {
        tags: ['Courses'],
        summary: 'Enroll in a course',
        security: auth,
        parameters: [idParam()],
        responses: { 201: ok('Enrolled'), ...errors },
      },
      delete: {
        tags: ['Courses'],
        summary: 'Leave a course',
        security: auth,
        parameters: [idParam()],
        responses: { 204: ok('Unenrolled') },
      },
    },
    '/courses/{id}/reviews': {
      get: { tags: ['Courses'], summary: 'Course reviews', parameters: [idParam()], responses: { 200: ok('Reviews') } },
      post: {
        tags: ['Courses'],
        summary: 'Create or update your review (requires enrollment)',
        security: auth,
        parameters: [idParam()],
        requestBody: {
          content: json({
            type: 'object',
            properties: { rating: { type: 'integer', minimum: 1, maximum: 5 }, comment: { type: 'string' } },
          }),
        },
        responses: { 201: ok('Saved'), 403: ok('Not enrolled'), ...errors },
      },
    },
    '/enrollments': {
      get: {
        tags: ['Courses'],
        summary: 'My courses with progress and next lesson',
        security: auth,
        responses: { 200: ok('Enrolled courses') },
      },
    },
    '/lessons/{id}': {
      get: {
        tags: ['Lessons'],
        summary: 'Lesson content, vocabulary and quiz questions (without answers)',
        security: auth,
        parameters: [idParam()],
        responses: { 200: ok('Lesson'), ...errors },
      },
    },
    '/lessons/{id}/complete': {
      post: {
        tags: ['Lessons'],
        summary: 'Mark a lesson without a quiz as complete',
        security: auth,
        parameters: [idParam()],
        responses: { 200: ok('Completion result'), ...errors },
      },
    },
    '/lessons/{id}/quiz': {
      post: {
        tags: ['Lessons'],
        summary: 'Submit quiz answers; passing (≥70%) completes the lesson',
        security: auth,
        parameters: [idParam()],
        requestBody: {
          content: json({ type: 'object', properties: { answers: { type: 'array', items: { type: 'integer' } } } }),
        },
        responses: { 200: ok('Graded quiz', ref('QuizResult')), ...errors },
      },
    },
    '/practice/flashcards': {
      get: {
        tags: ['Practice'],
        summary: 'Shuffled vocabulary deck from enrolled courses',
        security: auth,
        parameters: [
          { name: 'courseId', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { 200: ok('Flashcards') },
      },
    },
    '/practice/word-of-the-day': {
      get: { tags: ['Practice'], summary: 'Word of the day', responses: { 200: ok('Word') } },
    },
    '/notifications': {
      get: { tags: ['Notifications'], summary: 'My notifications', security: auth, responses: { 200: ok('List') } },
    },
    '/notifications/read-all': {
      post: { tags: ['Notifications'], summary: 'Mark all as read', security: auth, responses: { 204: ok('Done') } },
    },
    '/notifications/{id}/read': {
      patch: {
        tags: ['Notifications'],
        summary: 'Mark one as read',
        security: auth,
        parameters: [idParam()],
        responses: { 204: ok('Done') },
      },
    },
    '/notifications/{id}': {
      delete: {
        tags: ['Notifications'],
        summary: 'Delete a notification',
        security: auth,
        parameters: [idParam()],
        responses: { 204: ok('Deleted') },
      },
    },
    '/leaderboard': { get: { tags: ['Community'], summary: 'Top learners by XP', responses: { 200: ok('Leaders') } } },
    '/faq': { get: { tags: ['Community'], summary: 'Frequently asked questions', responses: { 200: ok('FAQs') } } },
    '/admin/stats': {
      get: { tags: ['Admin'], summary: 'Platform statistics', security: auth, responses: { 200: ok('Stats'), 403: ok('Admins only') } },
    },
    '/admin/users': {
      get: { tags: ['Admin'], summary: 'All users', security: auth, responses: { 200: ok('Users') } },
    },
    '/admin/courses': {
      get: { tags: ['Admin'], summary: 'All courses incl. drafts', security: auth, responses: { 200: ok('Courses') } },
      post: {
        tags: ['Admin'],
        summary: 'Create a course',
        security: auth,
        requestBody: { content: json(ref('CourseInput')) },
        responses: { 201: ok('Created'), ...errors },
      },
    },
    '/admin/courses/{id}': {
      patch: {
        tags: ['Admin'],
        summary: 'Update a course',
        security: auth,
        parameters: [idParam()],
        requestBody: { content: json(ref('CourseInput')) },
        responses: { 200: ok('Updated'), ...errors },
      },
      delete: {
        tags: ['Admin'],
        summary: 'Delete a course',
        security: auth,
        parameters: [idParam()],
        responses: { 204: ok('Deleted') },
      },
    },
    '/admin/courses/{id}/lessons': {
      post: {
        tags: ['Admin'],
        summary: 'Add a lesson with vocabulary and quiz',
        security: auth,
        parameters: [idParam()],
        requestBody: { content: json(ref('LessonInput')) },
        responses: { 201: ok('Created'), ...errors },
      },
    },
    '/admin/lessons/{id}': {
      delete: {
        tags: ['Admin'],
        summary: 'Delete a lesson',
        security: auth,
        parameters: [idParam()],
        responses: { 204: ok('Deleted') },
      },
    },
  },
};
