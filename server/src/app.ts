import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { config } from './config.ts';
import type { Db } from './db/database.ts';
import { openApiSpec } from './docs/openapi.ts';
import { errorHandler, notFoundHandler } from './middleware/errors.ts';
import { adminRouter } from './routes/admin.ts';
import { coursesRouter, enrollmentsRouter } from './routes/courses.ts';
import { lessonsRouter } from './routes/lessons.ts';
import { faqRouter, leaderboardRouter, notificationsRouter, practiceRouter } from './routes/misc.ts';
import { authRouter, usersRouter } from './routes/users.ts';

export function createApp(db: Db) {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Ionicons are inlined as data: URIs and fetched at runtime.
          'connect-src': ["'self'", 'data:'],
          'img-src': ["'self'", 'data:', 'https:'],
          'frame-src': ['https://www.youtube-nocookie.com', 'https://www.youtube.com', 'https://player.vimeo.com'],
        },
      },
    }),
  );
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || config.corsOrigins.includes(origin)),
    }),
  );
  app.use(express.json({ limit: '200kb' }));
  if (!config.isTest) app.use(morgan(config.isProduction ? 'combined' : 'dev'));

  const api = express.Router();
  api.get('/health', (_req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
  });
  api.use('/auth', authRouter(db));
  api.use('/users', usersRouter(db));
  api.use('/courses', coursesRouter(db));
  api.use('/enrollments', enrollmentsRouter(db));
  api.use('/lessons', lessonsRouter(db));
  api.use('/practice', practiceRouter(db));
  api.use('/notifications', notificationsRouter(db));
  api.use('/leaderboard', leaderboardRouter(db));
  api.use('/faq', faqRouter(db));
  api.use('/admin', adminRouter(db));
  api.get('/openapi.json', (_req, res) => {
    res.json(openApiSpec);
  });
  api.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, { customSiteTitle: 'Deutschly API' }));
  api.use(notFoundHandler);

  app.use('/api', api);

  // Serve the built Ionic app so the whole platform runs from a single URL.
  const index = path.join(config.webDir, 'index.html');
  if (fs.existsSync(index)) {
    app.use(express.static(config.webDir, { index: false, maxAge: '1h' }));
    app.get(/.*/, (_req, res) => res.sendFile(index));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
