import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./firebase', () => ({ auth: { currentUser: null } }));

import { pendingSessionResults, saveSessionResult, syncSessionResults } from './sessionResults';

const UID = 'user_1';
const result = (sessionId: string, calculatedKcal = 150) => ({
  sessionId,
  body: { actualDurationMinutes: 30, metValue: 6, calculatedKcal },
  finishedAt: '2026-12-15T10:00:00.000Z',
});

/** localStorage stand-in (Node has none); survives "reloads" because the module reads it on every call. */
function fakeStorage() {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
  return data;
}

/** fetch stub: `network` decides each answer — 'down' (fetch fails), or an HTTP status. */
function fakeNetwork() {
  const sent: string[] = [];
  const state = { network: 'up' as 'up' | 'down', status: 204 };
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (state.network === 'down') throw new TypeError('Failed to fetch');
    sent.push(url);
    return state.status === 204
      ? new Response(null, { status: 204 })
      : new Response(JSON.stringify({ error: 'nope' }), { status: state.status });
  }));
  return { sent, state };
}

beforeEach(() => fakeStorage());
afterEach(() => vi.unstubAllGlobals());

describe('session results kept on the device until confirmed (NFR-08 / AC-PLN-3-05)', () => {
  it('network down → the result stays on the device; once back up, the next sync sends it and clears it', async () => {
    const net = fakeNetwork();
    net.state.network = 'down';
    await saveSessionResult(UID, result('s1'));
    expect(pendingSessionResults(UID).map((r) => r.sessionId)).toEqual(['s1']);

    net.state.network = 'up';
    await syncSessionResults(UID);
    expect(net.sent).toEqual(['/api/workouts/sessions/s1/complete']);
    expect(pendingSessionResults(UID)).toEqual([]);
  });

  it('a server error (5xx) or an expired session (401) keeps the result for a later sync', async () => {
    const net = fakeNetwork();
    for (const status of [503, 401]) {
      net.state.status = status;
      await saveSessionResult(UID, result('s1'));
      expect(pendingSessionResults(UID)).toHaveLength(1);
    }
  });

  it('a result the server rejects for good (404 unknown session) is dropped, not retried forever', async () => {
    const net = fakeNetwork();
    net.state.status = 404;
    await saveSessionResult(UID, result('gone'));
    expect(pendingSessionResults(UID)).toEqual([]);
  });

  it('two syncs at once send each waiting result only once', async () => {
    const net = fakeNetwork();
    net.state.network = 'down';
    await saveSessionResult(UID, result('s1'));
    await saveSessionResult(UID, result('s2', 90));
    net.state.network = 'up';
    await Promise.all([syncSessionResults(UID), syncSessionResults(UID)]);
    expect(net.sent).toEqual(['/api/workouts/sessions/s1/complete', '/api/workouts/sessions/s2/complete']);
    expect(pendingSessionResults(UID)).toEqual([]);
  });

  it('saving the same session again replaces it instead of queueing it twice', async () => {
    const net = fakeNetwork();
    net.state.network = 'down';
    await saveSessionResult(UID, result('s1', 100));
    await saveSessionResult(UID, result('s1', 120));
    expect(pendingSessionResults(UID).map((r) => r.body.calculatedKcal)).toEqual([120]);
  });

  it('results are kept per user', async () => {
    const net = fakeNetwork();
    net.state.network = 'down';
    await saveSessionResult(UID, result('s1'));
    expect(pendingSessionResults('someone_else')).toEqual([]);
  });
});
