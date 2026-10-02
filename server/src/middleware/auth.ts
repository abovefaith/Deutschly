import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.ts';
import { HttpError } from '../http-error.ts';

export type Role = 'student' | 'admin';

export interface AuthUser {
  id: number;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

interface TokenPayload {
  sub: string;
  role: Role;
}

export function signToken(user: AuthUser): string {
  const payload: TokenPayload = { sub: String(user.id), role: user.role };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

function readToken(req: Request): AuthUser | undefined {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return undefined;
  try {
    const payload = jwt.verify(header.slice(7), config.jwtSecret) as unknown as TokenPayload;
    return { id: Number(payload.sub), role: payload.role };
  } catch {
    throw HttpError.unauthorized('Your session has expired, please sign in again');
  }
}

/** Attaches `req.user` when a valid token is present, but does not require one. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  req.user = readToken(req);
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const user = readToken(req);
  if (!user) throw HttpError.unauthorized();
  req.user = user;
  next();
}

export function requireRole(role: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    requireAuth(req, res, () => {
      if (req.user!.role !== role) throw HttpError.forbidden();
      next();
    });
  };
}

/** Narrowing helper for handlers mounted behind `requireAuth`. */
export function currentUser(req: Request): AuthUser {
  if (!req.user) throw HttpError.unauthorized();
  return req.user;
}
