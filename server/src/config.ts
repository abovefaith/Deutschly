import path from 'node:path';

const env = process.env;
const isProduction = env.NODE_ENV === 'production';

if (isProduction && !env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

export const config = {
  port: Number(env.PORT ?? 3000),
  isProduction,
  isTest: env.NODE_ENV === 'test',
  jwtSecret: env.JWT_SECRET ?? 'dev-only-secret-do-not-use-in-production',
  jwtExpiresIn: (env.JWT_EXPIRES_IN ?? '7d') as `${number}d` | `${number}h`,
  databasePath: env.DATABASE_PATH ?? path.resolve(import.meta.dirname, '../data/deutschly.db'),
  corsOrigins: (env.CORS_ORIGINS ?? 'http://localhost:4200,http://localhost:8100,capacitor://localhost,http://localhost')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  /** Built Ionic app, served by the API in production for single-URL deploys. */
  webDir: env.WEB_DIR ?? path.resolve(import.meta.dirname, '../../www'),
};
