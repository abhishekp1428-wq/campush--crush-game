import {
  CURATED_DATE_PLANS,
  type CuratedDatePlan,
  type DatePreferences,
} from './data';

const SAVED_PLANS_KEY = 'campus_crush_saved_date_plans_v1';

export interface ScoredDateSuggestion {
  plan: CuratedDatePlan;
  matchPercent: number;
  score: number;
  matchedTraits: string[];
}

export function scorePlanAgainstPreferences(
  plan: CuratedDatePlan,
  prefs: DatePreferences
): ScoredDateSuggestion {
  let points = 160;
  const matchedTraits: string[] = [];

  if (plan.moods.includes(prefs.mood)) {
    points += 85;
    matchedTraits.push(`${prefs.mood} mood`);
  }
  if (plan.budgets.includes(prefs.budget)) {
    points += 75;
    matchedTraits.push(`${prefs.budget} budget`);
  }
  if (prefs.time === 'any' || plan.times.includes(prefs.time)) {
    points += 60;
    matchedTraits.push(prefs.time === 'any' ? 'flexible timing' : `${prefs.time} vibe`);
  }
  if (plan.activities.includes(prefs.activity)) {
    points += 80;
    matchedTraits.push(`${prefs.activity} pick`);
  }

  const maxPoints = 460;
  const matchPercent = Math.min(99, Math.max(68, Math.round((points / maxPoints) * 100)));

  return {
    plan,
    matchPercent,
    score: points,
    matchedTraits,
  };
}

export function getRankedSuggestions(
  prefs: DatePreferences
): ScoredDateSuggestion[] {
  return CURATED_DATE_PLANS.map((plan) =>
    scorePlanAgainstPreferences(plan, prefs)
  ).sort((a, b) => b.score - a.score);
}

export function loadSavedPlanIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function toggleSavedPlanId(planId: string): string[] {
  const current = loadSavedPlanIds();
  const exists = current.includes(planId);
  const next = exists
    ? current.filter((id) => id !== planId)
    : [planId, ...current];

  try {
    window.localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage issues
  }
  return next;
}
