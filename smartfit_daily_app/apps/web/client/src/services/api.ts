import { auth } from './firebase';

/**
 * Writes still on their way to the server. Some writes are deliberately not
 * awaited by the screen that starts them — WorkoutSessionScreen posts the
 * finished session and navigates on at once (NFR-02, feedback within 250 ms)
 * — so a read issued right after (the Daily Dashboard's GET /logs/{today}
 * after "เสร็จสิ้น") could reach the server first and show the day's
 * calories without that session. Every read therefore waits until the
 * writes started before it have settled (read-your-writes).
 */
const pendingWrites = new Set<Promise<unknown>>();

/** The server answered, with an error status. A failed fetch (no answer at all) throws a TypeError instead. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method ?? 'GET').toUpperCase();
  if (method === 'GET') {
    if (pendingWrites.size) await Promise.allSettled([...pendingWrites]);
    return send<T>(path, init);
  }
  const write = send<T>(path, init);
  pendingWrites.add(write);
  write.then(
    () => pendingWrites.delete(write),
    () => pendingWrites.delete(write),
  );
  return write;
}

/**
 * Generic fetch wrapper for the Express API (replaces the httpsCallable()
 * calls the app used when the backend was Firebase Cloud Functions).
 * Attaches the signed-in user's Firebase ID token as a Bearer header, which
 * server/middleware/authenticate.ts verifies.
 */
async function send<T>(path: string, init?: RequestInit): Promise<T> {
  const idToken = await auth.currentUser?.getIdToken();

  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(body.error ?? `Request to ${path} failed (${res.status})`, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

/** POST /api/auth/forgot-password — REQ-16. No auth header needed (user isn't signed in yet). */
export async function requestPasswordReset(email: string) {
  const res = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? 'Request failed');
  }
}
