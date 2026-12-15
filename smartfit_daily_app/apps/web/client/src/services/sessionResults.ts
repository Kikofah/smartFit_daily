import { api, ApiError } from './api';

/**
 * Finished-session results kept on the device until the server confirms them
 * (NFR-08 / AC-PLN-3-05): a result is written to localStorage *before* it is
 * sent, removed only once POST /workouts/sessions/{id}/complete succeeds, and
 * sent again on the next sync otherwise — so an unstable network, a closed
 * tab or a reload does not lose the session. The server counts each session
 * once, so sending a result twice is safe.
 *
 * Syncs run when a result is saved, when the app starts with a signed-in user,
 * when the browser reports it is back online, and every 30 s while any result
 * is still waiting (useSyncSessionResults).
 */
export interface SessionResult {
  sessionId: string;
  body: { actualDurationMinutes: number; metValue: number; calculatedKcal: number };
  /** When the session ended (ISO), for diagnostics only — the server dates the log from the session's own start. */
  finishedAt: string;
}

const storageKey = (uid: string) => `smartfit.sessionResults.${uid}`;

function read(uid: string): SessionResult[] {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    return raw ? (JSON.parse(raw) as SessionResult[]) : [];
  } catch {
    return [];
  }
}

function write(uid: string, results: SessionResult[]) {
  try {
    if (results.length) localStorage.setItem(storageKey(uid), JSON.stringify(results));
    else localStorage.removeItem(storageKey(uid));
  } catch {
    // Storage full or blocked (private mode): the in-flight send still runs,
    // the result just isn't protected against a reload.
  }
}

export function pendingSessionResults(uid: string): SessionResult[] {
  return read(uid);
}

/**
 * A rejection the server will give again however often we resend: the
 * request itself is wrong (400/404/409/422…), so keeping it would block the
 * queue forever. 401/403 (session expired), 408 and 429 are worth retrying,
 * as is any 5xx and a failed fetch (no answer at all — the unstable-network case).
 */
function isPermanent(error: unknown) {
  return error instanceof ApiError && error.status >= 400 && error.status < 500 && ![401, 403, 408, 429].includes(error.status);
}

let queue: Promise<void> = Promise.resolve();

/** Sends every waiting result, oldest first. Calls are serialized, so two syncs never send the same result at once. */
export function syncSessionResults(uid: string): Promise<void> {
  queue = queue.then(async () => {
    for (const result of read(uid)) {
      try {
        await api.post(`/workouts/sessions/${result.sessionId}/complete`, result.body);
      } catch (error) {
        if (!isPermanent(error)) return; // keep this and later ones for the next sync
      }
      write(uid, read(uid).filter((r) => r.sessionId !== result.sessionId));
    }
  });
  return queue;
}

/** Keeps the result on the device, then tries to send it right away. */
export function saveSessionResult(uid: string, result: SessionResult): Promise<void> {
  const results = read(uid).filter((r) => r.sessionId !== result.sessionId);
  write(uid, [...results, result]);
  return syncSessionResults(uid);
}
