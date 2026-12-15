import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { noStore } from './noStore';

describe('noStore middleware (per-user API responses must never sit in a shared cache)', () => {
  it('marks the response private + no-store and passes the request on', () => {
    const set = vi.fn();
    const next = vi.fn();
    noStore({} as Request, { set } as unknown as Response, next as NextFunction);
    expect(set).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
    expect(next).toHaveBeenCalledOnce();
  });
});
