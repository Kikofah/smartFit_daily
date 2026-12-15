/**
 * REC-1/REC-4 — picks the best-matching YouTube candidate for the user's
 * remaining calorie target/equipment using Claude, since YouTube's own
 * metadata has no structured "calories burned"/intensity field to filter on
 * (see docs/02-design/02-technical/detailed-design/02-daily-youtube-recommendation.md's
 * matching/widen-retry algorithm — this is that matching step).
 */
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod/v4';
import type { ActivityType, EquipmentType, Intensity } from '@smartfit/shared-types';
import type { YoutubeCandidate } from './youtube';
import { MET_TABLE, computeMetCalorieBurnKcal } from '../domain/metCalorieBurn';

// Created lazily so a missing CLAUDE_API_KEY surfaces as a caught per-request
// error (same graceful-failure path as before) instead of a crash at import time.
let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) client = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });
  return client;
}

const PickedVideoSchema = z.object({
  externalVideoId: z.string(),
  activityType: z.enum(['cardio', 'strength', 'hiit']),
  intensity: z.enum(['low', 'medium', 'high']),
  includesWarmupCooldown: z.boolean(),
});

// MET_TABLE/computeMetCalorieBurnKcal (server/domain/metCalorieBurn.ts) mirror
// WorkoutSessionScreen.tsx's own MET_TABLE/formula exactly, so the "≈ X kcal"
// shown on the dashboard before starting matches what a completed session
// actually logs. Deliberately independent of the user's remaining/goal kcal —
// this is what the video itself burns, not a number picked to fit the goal.

export interface PickedVideo {
  externalVideoId: string;
  title: string;
  durationMinutes: number;
  activityType: ActivityType;
  intensity: Intensity;
  estimatedKcal: number;
  includesWarmupCooldown: boolean;
}

/**
 * Uses Claude to pick one candidate best matching `remainingKcal`/`equipmentTypes`
 * and estimate its intensity/calorie burn from title+description+duration alone.
 * Returns null only when there are no candidates to choose from at all, or
 * Claude's response doesn't parse — the exact "no good enough match" tolerance
 * (api-spec.md §4 item 1) is still an open point, so this is deliberately
 * best-effort rather than a hard reject.
 */
export async function pickBestVideo(
  candidates: YoutubeCandidate[],
  remainingKcal: number,
  equipmentTypes: EquipmentType[],
  weightKg: number,
): Promise<PickedVideo | null> {
  if (candidates.length === 0) return null;

  let picked: z.infer<typeof PickedVideoSchema> | null;
  try {
    const response = await getClient().messages.parse({
      // Haiku — fast and cheap, plenty capable for ranking a handful of
      // video candidates.
      model: 'claude-haiku-5-5',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are picking one workout video for a fitness app user, from real YouTube search results.

Remaining calorie target for today: ${remainingKcal} kcal.
Equipment available: ${equipmentTypes.length > 0 ? equipmentTypes.join(', ') : 'none'}.

Only pick a video whose equipment needs (inferred from its title/description) match what's available — if equipment is "none", only pick bodyweight/no-equipment videos. Estimate intensity from the title, description, and duration alone (view/like counts aren't shown and shouldn't factor in) — pick whichever intensity best fits the remaining calorie target.

Candidates:
${JSON.stringify(
  candidates.map((c) => ({
    id: c.externalVideoId,
    title: c.title,
    description: c.description,
    durationMinutes: c.durationMinutes,
  })),
)}`,
        },
      ],
      output_config: { format: zodOutputFormat(PickedVideoSchema) },
    });
    picked = response.parsed_output ?? null;
  } catch (err) {
    // A refusal/unparseable reply is "no pick"; auth/network errors still throw
    // to the route's own error handling.
    if (err instanceof Anthropic.APIError) throw err;
    return null;
  }
  if (!picked) return null;

  const candidate = candidates.find((c) => c.externalVideoId === picked.externalVideoId);
  if (!candidate) return null; // guard against a hallucinated id

  const metValue = MET_TABLE[picked.activityType][picked.intensity];
  const estimatedKcal = computeMetCalorieBurnKcal(metValue, weightKg, candidate.durationMinutes);

  return {
    externalVideoId: picked.externalVideoId,
    title: candidate.title,
    durationMinutes: candidate.durationMinutes,
    activityType: picked.activityType,
    intensity: picked.intensity,
    estimatedKcal,
    includesWarmupCooldown: picked.includesWarmupCooldown,
  };
}
