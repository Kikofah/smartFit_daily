import { Router } from 'express';
import { db } from '../../firebaseAdmin';
import { asyncHandler } from '../../asyncHandler';
import { recomputeStreak } from '../logging-streak/recomputeStreak';
import { selectActualCalorieBurn } from '../../domain/metCalorieBurn';
import { accumulateDailyLog, applyCalorieDeltaToDailyLog } from '../../domain/dailyLog';

export const router = Router();

/**
 * POST /api/workouts/sessions/:sessionId/complete — REC-2 / REQ-05
 * MET is computed client-side (NFR-01/03); this route validates and
 * persists it, preferring a wearable reading if one already arrived
 * (INT-3). Must give UI feedback within 250ms (NFR-02) — the client shows
 * an optimistic state and does not block on this call's round trip.
 *
 * Idempotent per session: the client keeps a result on the device until
 * this route confirms it and resends it otherwise (NFR-08, AC-PLN-3-05),
 * so a session that is already `completed` is answered 204 and not added again.
 */
router.post(
  '/workouts/sessions/:sessionId/complete',
  asyncHandler<{ sessionId: string }>(async (req, res) => {
    const { sessionId } = req.params;
    const { actualDurationMinutes, metValue, calculatedKcal } = req.body as {
      actualDurationMinutes: number;
      metValue: number;
      calculatedKcal: number;
    };
    const sessionRef = db.doc(`users/${req.userId}/workoutSessions/${sessionId}`);
    const profileRef = db.doc(`users/${req.userId}`);

    // One transaction, so a result sent twice (the client resends results it
    // could not confirm — NFR-08 / AC-PLN-3-05) is counted once even when the
    // two requests arrive together.
    const outcome = await db.runTransaction(async (tx) => {
      const session = await tx.get(sessionRef);
      // Referential existence validation (NFR-12) — Firestore has no FK.
      if (!session.exists) return 'not_found' as const;
      // Already counted: a resend of a result the server did receive.
      if (session.data()?.status === 'completed') return 'already_completed' as const;

      // The log belongs to the day the workout started, not the day the
      // result reaches the server: a result kept on the device while the
      // network was down may only arrive after midnight. startedAt is set by
      // POST /workouts/sessions, so it is the server's clock, not the client's.
      const startedAt = session.data()?.startedAt as string | undefined;
      const logDate = startedAt ? startedAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
      const logRef = db.doc(`users/${req.userId}/dailyLogs/${logDate}`);

      const wearableReading = session.data()?.wearableReading;
      const actualCalorieBurn = selectActualCalorieBurn(wearableReading?.calorieValueKcal, calculatedKcal);
      const sessionKcal = actualCalorieBurn.calculatedKcal;

      const existingLog = (await tx.get(logRef)).data();
      const profile = (await tx.get(profileRef)).data();

      // PLN-3 all-or-nothing: accumulate this session's minutes/kcal onto
      // that day's daily_log (a second session the same day adds on top, it
      // doesn't overwrite), then compare against the daily target — no
      // partial credit even 1% under (detailed-design/03-planner-logging.md).
      // minutesExercised still accumulates in full here — only the kcal/
      // completionStatus step is shared with the wearable-readings route's
      // retroactive correction (see applyCalorieDeltaToDailyLog's doc comment).
      const { minutesExercised } = accumulateDailyLog(
        existingLog?.minutesExercised,
        existingLog?.accumulatedKcal,
        actualDurationMinutes,
        sessionKcal,
      );
      const goalKcal = profile?.goalSelection?.dailyCalorieTargetKcal ?? 0;
      const { accumulatedKcal, completionStatus } = applyCalorieDeltaToDailyLog(existingLog?.accumulatedKcal, sessionKcal, goalKcal);

      // Recorded on the session so a later wearable reading (INT-3, possibly
      // synced after midnight) corrects the same day's log this session fed.
      tx.set(
        sessionRef,
        {
          status: 'completed',
          logDate,
          actualDurationMinutes,
          actualCalorieBurn: actualCalorieBurn.source === 'wearable' ? actualCalorieBurn : { ...actualCalorieBurn, metValue },
        },
        { merge: true },
      );
      tx.set(logRef, { minutesExercised, accumulatedKcal, completionStatus, source: 'workout_session' }, { merge: true });
      return 'counted' as const;
    });

    if (outcome === 'not_found') return res.status(404).json({ error: 'sessionId not found.' });
    if (outcome === 'already_completed') return res.status(204).send();

    await recomputeStreak(req.userId!);

    return res.status(204).send();
  }),
);
