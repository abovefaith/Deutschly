import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodType, type z } from 'zod';
import { config } from '../config.ts';
import { HttpError } from '../http-error.ts';

/** Parses `data` with a zod schema, converting failures into a 400 with field errors. */
export function parse<S extends ZodType>(schema: S, data: unknown): z.infer<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_';
      fields[key] ??= issue.message;
    }
    throw HttpError.badRequest('Validation failed', fields);
  }
  return result.data;
}

export function parseId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw HttpError.badRequest('Invalid id');
  return id;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(HttpError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Validation failed', details: err.issues });
    return;
  }
  // body-parser errors carry a status (e.g. malformed JSON → 400)
  const status = (err as { status?: number }).status;
  if (status && status >= 400 && status < 500) {
    res.status(status).json({ error: (err as Error).message });
    return;
  }
  if (!config.isTest) console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side' });
}
