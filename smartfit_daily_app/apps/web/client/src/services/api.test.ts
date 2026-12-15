import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('./firebase', () => ({ auth: { currentUser: null } }));

import { api } from './api';

afterEach(() => vi.unstubAllGlobals());

/** fetch stub whose responses resolve only when the test says so. */
function controllableFetch() {
  const calls: { method: string; path: string; resolve: (body: unknown) => void }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) =>
      new Promise((resolve) => {
        calls.push({
          method: init?.method ?? 'GET',
          path: url,
          resolve: (body) => resolve(new Response(body === undefined ? null : JSON.stringify(body), { status: body === undefined ? 204 : 200 })),
        });
      }),
    ),
  );
  return calls;
}

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('api read-your-writes (Dashboard showed stale calories after a session)', () => {
  it('a GET started while a POST is in flight is sent only after the POST settles', async () => {
    const calls = controllableFetch();

    const post = api.post('/workouts/sessions/s1/complete', { calculatedKcal: 77 }); // not awaited, like WorkoutSessionScreen
    const get = api.get<{ accumulatedKcal: number }>('/logs/2026-12-15');
    await tick();
    expect(calls.map((c) => c.method)).toEqual(['POST']); // the read waits

    calls[0]!.resolve(undefined);
    await post;
    await tick();
    expect(calls.map((c) => c.method)).toEqual(['POST', 'GET']);

    calls[1]!.resolve({ accumulatedKcal: 77 });
    await expect(get).resolves.toEqual({ accumulatedKcal: 77 });
  });

  it('a failed write does not block later reads', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'POST' ? new Response(JSON.stringify({ error: 'boom' }), { status: 500 }) : new Response(JSON.stringify({ ok: true }), { status: 200 })));

    await expect(api.post('/x')).rejects.toThrow('boom');
    await expect(api.get('/y')).resolves.toEqual({ ok: true });
  });

  it('a GET with nothing pending goes straight out', async () => {
    const calls = controllableFetch();
    const get = api.get('/streak');
    await tick();
    expect(calls).toHaveLength(1);
    calls[0]!.resolve({ currentStreakDays: 1 });
    await expect(get).resolves.toEqual({ currentStreakDays: 1 });
  });
});
