import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarHeart,
  CheckCircle2,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { GameComponentProps, GamePhase, GameResultData } from '../../types';
import { GameLayout } from '../../components/GameLayout';
import { GameHeader } from '../../components/GameHeader';
import { GameButton } from '../../components/GameButton';
import { GameResult } from '../../components/GameResult';
import { GameLoading } from '../../components/GameLoading';
import {
  DateCalendarArtwork,
  DatePlannerIllustration,
} from '../../components/NotebookIllustrations';
import { useGameTimer, formatTime } from '../../utils/timer';
import { formatScore } from '../../utils/scoring';
import { soundEngine } from '../../utils/sound';
import {
  ACTIVITY_OPTIONS,
  BUDGET_OPTIONS,
  CURATED_DATE_PLANS,
  MOOD_OPTIONS,
  TIME_OPTIONS,
  type DatePreferences,
} from './data';
import {
  getRankedSuggestions,
  loadSavedPlanIds,
  toggleSavedPlanId,
} from './logic';

const DEFAULT_PREFS: DatePreferences = {
  mood: 'romantic',
  budget: 'medium',
  time: 'evening',
  activity: 'food',
};

export function DatePlannerGame({
  onBack,
  onComplete,
  onScoreUpdate,
  bestScore,
}: GameComponentProps) {
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [viewMode, setViewMode] = useState<'selector' | 'suggestion' | 'saved'>(
    'selector'
  );
  const [prefs, setPrefs] = useState<DatePreferences>(DEFAULT_PREFS);
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedPlanIds());
  const [liveScore, setLiveScore] = useState(0);
  const [finalResult, setFinalResult] = useState<GameResultData | null>(null);

  const timer = useGameTimer({ mode: 'stopwatch', autoStart: false });
  const startTimerRef = useRef(timer.start);
  const resetTimerRef = useRef(timer.reset);
  startTimerRef.current = timer.start;
  resetTimerRef.current = timer.reset;

  const startFresh = useCallback(() => {
    setPhase('loading');
    setViewMode('selector');
    setSuggestionIndex(0);
    setShuffleCount(0);
    setLiveScore(0);
    setFinalResult(null);
    resetTimerRef.current(0);
    onScoreUpdate?.(0);
  }, [onScoreUpdate]);

  useEffect(() => {
    startFresh();
  }, [startFresh]);

  useEffect(() => {
    if (phase !== 'loading') return;
    const id = window.setTimeout(() => {
      setPhase('playing');
      startTimerRef.current();
    }, 340);
    return () => window.clearTimeout(id);
  }, [phase]);

  const rankedSuggestions = useMemo(
    () => getRankedSuggestions(prefs),
    [prefs]
  );

  const activeSuggestion =
    rankedSuggestions[suggestionIndex % rankedSuggestions.length];

  const savedPlans = useMemo(
    () =>
      savedIds
        .map((id) => CURATED_DATE_PLANS.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [savedIds]
  );

  const handleGetSuggestion = () => {
    soundEngine.pop();
    setSuggestionIndex(0);
    setViewMode('suggestion');
    const previewScore = rankedSuggestions[0]?.score ?? 0;
    setLiveScore(previewScore);
    onScoreUpdate?.(previewScore);
  };

  const handleShuffle = () => {
    soundEngine.tap();
    const topPoolLength = Math.min(5, rankedSuggestions.length);
    const nextIdx = (suggestionIndex + 1) % topPoolLength;
    setSuggestionIndex(nextIdx);
    setShuffleCount((prev) => prev + 1);
    const nextScore = rankedSuggestions[nextIdx]?.score ?? liveScore;
    setLiveScore(nextScore);
    onScoreUpdate?.(nextScore);
  };

  const handleToggleSave = (planId: string) => {
    const next = toggleSavedPlanId(planId);
    setSavedIds(next);
    if (next.includes(planId)) {
      soundEngine.correct();
    } else {
      soundEngine.tap();
    }
  };

  const handleLockInPlan = () => {
    if (!activeSuggestion) return;
    timer.pause();
    soundEngine.win();

    const saveBonus = savedIds.includes(activeSuggestion.plan.id) ? 30 : 0;
    const finalScore = activeSuggestion.score + saveBonus;
    setLiveScore(finalScore);
    onScoreUpdate?.(finalScore);

    const result: GameResultData = {
      gameId: 'date-planner',
      title: activeSuggestion.plan.title,
      score: finalScore,
      won: activeSuggestion.matchPercent >= 75,
      durationSeconds: timer.elapsedSeconds,
      summary: activeSuggestion.plan.vibeNote,
      details: [
        { label: 'Match Score', value: `${activeSuggestion.matchPercent}%` },
        { label: 'Budget Est.', value: activeSuggestion.plan.estimatedCost },
        { label: 'Duration', value: activeSuggestion.plan.duration },
        { label: 'Saved Dates', value: `${savedIds.length}` },
      ],
      timestamp: Date.now(),
    };

    setFinalResult(result);
    setPhase('result');
    onComplete?.(result);
  };

  const isCurrentSaved = activeSuggestion
    ? savedIds.includes(activeSuggestion.plan.id)
    : false;

  return (
    <GameLayout
      header={
        <GameHeader
          title="Date Planner"
          subtitle="Plan the perfect campus date!"
          titleIcon={
            <CalendarHeart
              className="h-5 w-5 sm:h-6 sm:w-6 text-[#FF85BE]"
              aria-hidden="true"
            />
          }
          onBack={onBack}
          onRestart={startFresh}
          scoreLabel={formatScore(liveScore)}
          timeLabel={formatTime(timer.elapsedSeconds)}
        />
      }
    >
      {phase === 'loading' && (
        <GameLoading
          title="Date Planner"
          subtitle="Opening your Campus Crush date book..."
          illustration={<DatePlannerIllustration className="w-20 h-20" />}
        />
      )}

      {phase === 'playing' && (
        <div className="mx-auto w-full max-w-4xl flex flex-1 flex-col gap-5">
          {/* Quick View Switcher (Builder vs Saved Dates) */}
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                setViewMode('selector');
              }}
              className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                viewMode === 'selector' || viewMode === 'suggestion'
                  ? 'cc-glow-btn text-[#FFF1F5]'
                  : 'bg-[#260B2C]/85 border border-[#FF2997]/35 text-[#E5C3D8] hover:text-[#FFF1F5]'
              }`}
            >
              Plan Builder
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                setViewMode('saved');
              }}
              className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                viewMode === 'saved'
                  ? 'cc-glow-btn text-[#FFF1F5]'
                  : 'bg-[#260B2C]/85 border border-[#FF2997]/35 text-[#E5C3D8] hover:text-[#FFF1F5]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Saved Plans ({savedPlans.length})</span>
            </button>
          </div>

          {viewMode === 'saved' ? (
            <div className="cc-panel rounded-3xl p-5 sm:p-6 cc-animate-pop">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="cc-font-display text-xl font-bold text-[#FFF1F5]">
                    Your Saved Campus Dates
                  </h2>
                  <p className="text-xs text-[#FF85BE]">
                    Keep your favorite itineraries ready for the weekend.
                  </p>
                </div>
                <GameButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    soundEngine.tap();
                    setViewMode('selector');
                  }}
                >
                  New Plan
                </GameButton>
              </div>

              {savedPlans.length === 0 ? (
                <div className="rounded-2xl bg-[#190819]/75 border border-[#FF2997]/25 p-8 text-center">
                  <p className="text-sm text-[#E5C3D8]">
                    No saved date plans yet. Pick your mood and tap{' '}
                    <span className="text-[#FF85BE] font-semibold">
                      Get Suggestion
                    </span>{' '}
                    to bookmark a favorite!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {savedPlans.map((plan) => (
                    <article
                      key={plan.id}
                      className="rounded-2xl bg-[#190819]/80 border border-[#FF2997]/40 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl" aria-hidden="true">
                              {plan.accentEmoji}
                            </span>
                            <h3 className="cc-font-display text-base font-bold text-[#FFF1F5]">
                              {plan.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleSave(plan.id)}
                            aria-label={`Remove ${plan.title} from saved plans`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#AB82A5] hover:text-[#FF2997] hover:bg-[#260B2C] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="mt-1.5 text-xs text-[#E5C3D8] leading-relaxed">
                          {plan.tagline}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#FF2997]/20 pt-2.5 text-xs cc-font-mono text-[#FF85BE]">
                        <span>{plan.estimatedCost}</span>
                        <span>{plan.duration}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] items-center gap-6">
              {/* Left 3D Pink Heart Calendar & Sticky Note Artwork */}
              <div className="hidden lg:flex flex-col items-center justify-center">
                <DateCalendarArtwork className="w-48 h-52 cc-animate-float" />
              </div>

              {/* Right Interactive Studio: Either Preference Selector or Suggested Plan */}
              {viewMode === 'selector' ? (
                <div className="cc-panel-glow rounded-3xl p-5 sm:p-6 flex flex-col gap-5 cc-animate-pop">
                  {/* Mood Row */}
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#FFF1F5] mb-2.5">
                      Your Mood:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {MOOD_OPTIONS.map((opt) => {
                        const active = prefs.mood === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundEngine.tap();
                              setPrefs((prev) => ({ ...prev, mood: opt.id }));
                            }}
                            className={`min-h-[42px] rounded-full px-3 py-2 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                              active
                                ? 'cc-glow-btn text-[#FFF1F5] border border-[#FF85BE]'
                                : 'bg-[#190819]/85 border border-[#FF2997]/35 text-[#E5C3D8] hover:border-[#FF2997] hover:text-[#FFF1F5]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <span aria-hidden="true">{opt.emoji}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Budget Row */}
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#FFF1F5] mb-2.5">
                      Budget:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {BUDGET_OPTIONS.map((opt) => {
                        const active = prefs.budget === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundEngine.tap();
                              setPrefs((prev) => ({ ...prev, budget: opt.id }));
                            }}
                            className={`min-h-[42px] rounded-full px-3 py-2 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                              active
                                ? 'cc-glow-btn text-[#FFF1F5] border border-[#FF85BE]'
                                : 'bg-[#190819]/85 border border-[#FF2997]/35 text-[#E5C3D8] hover:border-[#FF2997] hover:text-[#FFF1F5]'
                            }`}
                          >
                            <span aria-hidden="true">{opt.emoji}</span>
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Row */}
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#FFF1F5] mb-2.5">
                      Time:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {TIME_OPTIONS.map((opt) => {
                        const active = prefs.time === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundEngine.tap();
                              setPrefs((prev) => ({ ...prev, time: opt.id }));
                            }}
                            className={`min-h-[42px] rounded-full px-3 py-2 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                              active
                                ? 'cc-glow-btn text-[#FFF1F5] border border-[#FF85BE]'
                                : 'bg-[#190819]/85 border border-[#FF2997]/35 text-[#E5C3D8] hover:border-[#FF2997] hover:text-[#FFF1F5]'
                            }`}
                          >
                            <span aria-hidden="true">{opt.emoji}</span>
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Activity Row */}
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#FFF1F5] mb-2.5">
                      Activity:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ACTIVITY_OPTIONS.map((opt) => {
                        const active = prefs.activity === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundEngine.tap();
                              setPrefs((prev) => ({ ...prev, activity: opt.id }));
                            }}
                            className={`min-h-[42px] rounded-full px-3 py-2 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                              active
                                ? 'cc-glow-btn text-[#FFF1F5] border border-[#FF85BE]'
                                : 'bg-[#190819]/85 border border-[#FF2997]/35 text-[#E5C3D8] hover:border-[#FF2997] hover:text-[#FFF1F5]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <span aria-hidden="true">{opt.emoji}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Primary Glowing Suggestion Button */}
                  <div className="pt-1 flex justify-center">
                    <GameButton
                      variant="primary"
                      size="lg"
                      onClick={handleGetSuggestion}
                      className="w-full sm:w-auto sm:min-w-[240px]"
                    >
                      <Sparkles className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                      <span>Get Suggestion</span>
                    </GameButton>
                  </div>
                </div>
              ) : (
                activeSuggestion && (
                  <div className="cc-panel-glow rounded-3xl p-5 sm:p-6 flex flex-col gap-5 cc-animate-pop">
                    {/* Plan Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#FF2997]/30 pb-4">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF1F5] text-3xl border-2 border-[#FF2997] shadow-[0_0_16px_rgba(255,41,151,0.35)]">
                          {activeSuggestion.plan.accentEmoji}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="cc-font-mono text-xs font-bold text-[#FF85BE]">
                              {activeSuggestion.matchPercent}% Match
                            </span>
                            <span className="text-[#9236BD]" aria-hidden="true">
                              ·
                            </span>
                            <span className="cc-font-mono text-xs text-[#E5C3D8]">
                              {activeSuggestion.plan.estimatedCost} ·{' '}
                              {activeSuggestion.plan.duration}
                            </span>
                          </div>
                          <h2 className="cc-font-display mt-0.5 text-xl sm:text-2xl font-bold text-[#FFF1F5]">
                            {activeSuggestion.plan.title}
                          </h2>
                          <p className="mt-1 text-xs sm:text-sm text-[#E5C3D8]">
                            {activeSuggestion.plan.tagline}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleSave(activeSuggestion.plan.id)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                          isCurrentSaved
                            ? 'bg-[#FF2997]/20 border-[#FF2997] text-[#FFF1F5]'
                            : 'bg-[#190819]/80 border-[#FF2997]/40 text-[#FF85BE] hover:border-[#FF2997]'
                        }`}
                      >
                        {isCurrentSaved ? (
                          <BookmarkCheck className="h-4 w-4 text-[#FF2997]" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{isCurrentSaved ? 'Saved' : 'Save Plan'}</span>
                      </button>
                    </div>

                    {/* 3-Stop Itinerary Cards */}
                    <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {activeSuggestion.plan.steps.map((step, idx) => (
                        <li
                          key={step.label}
                          className="rounded-2xl bg-[#190819]/80 border border-[#FF2997]/30 p-3.5"
                        >
                          <p className="text-[11px] cc-font-mono font-semibold text-[#FF85BE]">
                            0{idx + 1}. {step.label}
                          </p>
                          <p className="mt-1 text-sm font-bold text-[#FFF1F5]">
                            {step.spot}
                          </p>
                          <p className="mt-1 text-xs text-[#E5C3D8] leading-snug">
                            {step.detail}
                          </p>
                        </li>
                      ))}
                    </ol>

                    {/* Icebreaker Tip */}
                    <div className="rounded-2xl bg-[#9236BD]/18 border border-[#9236BD]/45 px-4 py-3 text-xs sm:text-sm text-[#FFF1F5]">
                      <span className="font-bold text-[#FF85BE]">
                        Conversation spark:{' '}
                      </span>
                      &ldquo;{activeSuggestion.plan.icebreaker}&rdquo;
                    </div>

                    {/* Action Bar: Adjust, Shuffle, Lock In */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                      <div className="flex items-center gap-2">
                        <GameButton
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            soundEngine.tap();
                            setViewMode('selector');
                          }}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit Filters</span>
                        </GameButton>

                        <GameButton
                          variant="secondary"
                          size="sm"
                          onClick={handleShuffle}
                        >
                          <Shuffle className="h-3.5 w-3.5 text-[#FF85BE]" aria-hidden="true" />
                          <span>
                            Shuffle{shuffleCount > 0 ? ` (${shuffleCount})` : ''}
                          </span>
                        </GameButton>
                      </div>

                      <GameButton
                        variant="primary"
                        size="md"
                        onClick={handleLockInPlan}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Lock In Date</span>
                      </GameButton>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}

      {phase === 'result' && finalResult && activeSuggestion && (
        <GameResult
          result={finalResult}
          bestScore={bestScore}
          isNewBest={finalResult.score > (bestScore ?? 0)}
          illustration={<DatePlannerIllustration className="w-24 h-24" />}
          onRestart={startFresh}
          onExit={onBack}
          extraContent={
            <div className="rounded-2xl bg-[#190819]/80 border border-[#FF2997]/35 p-4">
              <p className="text-xs font-bold text-[#FF85BE]">
                Locked-In Date Plan · {activeSuggestion.plan.estimatedCost}
              </p>
              <ol className="mt-2.5 space-y-2 text-sm text-[#FFF1F5]">
                {activeSuggestion.plan.steps.map((step, idx) => (
                  <li key={step.label} className="flex items-baseline gap-2">
                    <span className="cc-font-mono text-xs text-[#FF85BE]">
                      0{idx + 1}.
                    </span>
                    <span className="font-semibold">{step.spot}</span>
                    <span className="text-xs text-[#E5C3D8] truncate">
                      — {step.label}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          }
        />
      )}
    </GameLayout>
  );
}
