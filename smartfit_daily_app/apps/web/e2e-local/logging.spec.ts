import { expect, test } from '@playwright/test';
import { api, createAccount, loginViaUi, onboardViaApi, stubRecommendation, STUB_VIDEO, todayIso, uniqueEmail } from './helpers';

// REC-2 → PLN-3 → PLN-4: finish a workout session, and the daily log + streak
// are written all-or-nothing against the 180 kcal target (onboardViaApi).
// The stub video is cardio/medium (MET 6), so kcal = 6 × 60 kg × minutes / 60.
// page.clock fast-forwards the session timer instead of waiting in real time.

let idToken: string;

test.beforeEach(async ({ page }, testInfo) => {
  const email = uniqueEmail(testInfo);
  idToken = await createAccount(email);
  await onboardViaApi(idToken, 'นักวิ่ง อีทูอี');
  await stubRecommendation(page);
  await loginViaUi(page, email);
  await expect(page.getByText(STUB_VIDEO.title)).toBeVisible();
});

async function runSession(page: import('@playwright/test').Page, minutes: number) {
  await page.clock.install();
  await page.getByText('เริ่มออกกำลังกาย', { exact: true }).click();
  await expect(page).toHaveURL(/\/workout\/session$/);
  await page.clock.runFor(minutes * 60_000);
  await page.getByText('จบเซสชัน', { exact: true }).click();
  await expect(page).toHaveURL(/\/workout\/result$/);
}

async function streakDays() {
  return (await api<{ currentStreakDays: number }>(idToken, 'GET', '/streak')).body.currentStreakDays;
}

async function todayLog() {
  return (await api<{ accumulatedKcal: number; minutesExercised: number; completionStatus: string }>(idToken, 'GET', `/logs/${todayIso()}`)).body;
}

test('31-minute session reaches the 180 kcal target → completed, streak 1 (TC-PLN-3-001/002)', async ({ page }) => {
  await runSession(page, 31); // 6 × 60 × 31/60 = 186 kcal

  await expect(page.getByText('ครบเป้าหมายวันนี้แล้ว')).toBeVisible();
  await expect(page.getByText('186 kcal')).toBeVisible();

  // The complete call is fire-and-forget from the client (NFR-02), so poll.
  await expect.poll(todayLog).toMatchObject({ accumulatedKcal: 186, completionStatus: 'completed' });
  await expect.poll(streakDays).toBe(1); // recomputed after the log is written — poll, don't read once

  await page.getByText('เสร็จสิ้น', { exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('10-minute session stays under the target → incomplete, streak 0 (TC-PLN-3-004)', async ({ page }) => {
  await runSession(page, 10); // 6 × 60 × 10/60 = 60 kcal

  await expect(page.getByText('วันนี้ยังไม่ครบเป้า')).toBeVisible();
  await expect(page.getByText('60 kcal')).toBeVisible();

  await expect.poll(todayLog).toMatchObject({ accumulatedKcal: 60, completionStatus: 'incomplete' });
  await expect.poll(streakDays).toBe(0);
});

test('dashboard shows the new calories right after "เสร็จสิ้น", without a reload (read-your-writes)', async ({ page }) => {
  // The client posts the finished session without awaiting it (NFR-02) and
  // lets the user leave the result screen at once. Hold that POST back so
  // the dashboard's GET /logs/{today} is issued while it is still in flight —
  // the race that used to leave the ring at 0 until a reload.
  const order: string[] = [];
  await page.route('**/api/workouts/sessions/*/complete', async (route) => {
    order.push('complete:sent');
    await new Promise((r) => setTimeout(r, 1_500));
    await route.continue();
  });
  page.on('response', (res) => {
    if (/\/api\/workouts\/sessions\/[^/]+\/complete$/.test(res.url())) order.push('complete:done');
  });
  page.on('request', (req) => {
    if (req.url().endsWith(`/api/logs/${todayIso()}`)) order.push('logs:sent');
  });

  await runSession(page, 10); // 60 kcal
  order.length = 0; // keep only what happens from here on
  await page.getByText('เสร็จสิ้น', { exact: true }).click(); // immediately
  await expect(page).toHaveURL(/\/$/);

  const ring = page.getByText('/ 180 kcal', { exact: true }).locator('..');
  await expect(ring).toHaveText('60/ 180 kcal');
  expect(order.indexOf('logs:sent')).toBeGreaterThan(order.indexOf('complete:done'));
});

test('network drops while saving the result → kept on the device through a reload, synced once when back (AC-PLN-3-05 / TC-PLN-3-007)', async ({ page }) => {
  // Only the result upload fails; the page itself still loads, so it can be reloaded "offline".
  await page.route('**/api/workouts/sessions/*/complete', (route) => route.abort('internetdisconnected'));
  const pending = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('smartfit.sessionResults.') && localStorage.getItem(k)).length);

  await runSession(page, 10); // 60 kcal
  await expect(page.getByText('60 kcal')).toBeVisible(); // result screen still answers at once (NFR-02)
  await page.getByText('เสร็จสิ้น', { exact: true }).click();
  await expect(page).toHaveURL(/\/$/);

  expect(await pending()).toBe(1);
  expect((await api(idToken, 'GET', `/logs/${todayIso()}`)).body).not.toMatchObject({ accumulatedKcal: 60 });

  await page.reload(); // the sync on start fails again — the result must survive it
  await expect(page.getByText('/ 180 kcal', { exact: true })).toBeVisible();
  expect(await pending()).toBe(1);

  await page.unroute('**/api/workouts/sessions/*/complete');
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect.poll(todayLog).toMatchObject({ accumulatedKcal: 60, minutesExercised: 10, completionStatus: 'incomplete' });
  await expect.poll(pending).toBe(0);

  // Counted once: another online event and a reload add nothing.
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.reload();
  await expect(page.getByText('/ 180 kcal', { exact: true }).locator('..')).toHaveText('60/ 180 kcal');
  expect((await todayLog()).accumulatedKcal).toBe(60);
});
