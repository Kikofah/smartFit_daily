import type { NextFunction, Request, Response } from 'express';

/**
 * API responses are per-user (keyed by the Firebase ID token, not the URL), so
 * no shared cache may keep them. Without this, Firebase Hosting's CDN cached
 * GET /api/profile for 10 minutes (`cache-control: max-age=600`,
 * `x-cache: HIT`, no `Vary: Authorization`) and served one user's response to
 * everyone asking for the same URL — including a stale 404 that bounced new
 * users back to onboarding after they had finished it.
 */
export function noStore(_req: Request, res: Response, next: NextFunction) {
  res.set('Cache-Control', 'private, no-store');
  next();
}
