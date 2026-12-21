import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Crown,
  Flame,
  Lightbulb,
  SkipForward,
  Sparkles,
  Target,
} from 'lucide-react';
import type { GameComponentProps, GamePhase, GameResultData } from '../../types';
import { GameLayout } from '../../components/GameLayout';
import { GameHeader } from '../../components/GameHeader';
import { GameButton } from '../../components/GameButton';
import { GameResult } from '../../components/GameResult';
import { GameLoading } from '../../components/GameLoading';
import { EmojiDecodeIllustration } from '../../components/NotebookIllustrations';
import { useGameTimer, formatTime } from '../../utils/timer';
import { formatScore } from '../../utils/scoring';
import { soundEngine } from '../../utils/sound';
import {
  EMOJI_CATEGORIES,
  type EmojiCategoryId,
  type EmojiPuzzle,
} from './data';
import {
  buildAnswerOptions,
  isGuessCorrect,
  pickSessionPuzzles,
  scoreEmojiRound,
} from './logic';

const TOTAL_ROUNDS = 6;

export function EmojiDecodeGame({
  onBack,
  onComplete,
  onScoreUpdate,
  bestScore,
}: GameComponentProps) {
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [category, setCategory] = useState<EmojiCategoryId>('all');
  const [puzzles, setPuzzles] = useState<EmojiPuzzle[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [typedGuess, setTypedGuess] = useState('');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState(0);
  const [score, setScore] = useState(0);
  const [lastPointsEarned, setLastPointsEarned] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [wrongOption, setWrongOption] = useState<string | null>(null);
  const [roundStatus, setRoundStatus] = useState<'active' | 'solved' | 'skipped'>(
    'active'
  );
  const [roundStartElapsed, setRoundStartElapsed] = useState(0);
  const [finalResult, setFinalResult] = useState<GameResultData | null>(null);

  const timer = useGameTimer({ mode: 'stopwatch', autoStart: false });
  const startTimerRef = useRef(timer.start);
  const resetTimerRef = useRef(timer.reset);
  startTimerRef.current = timer.start;
  resetTimerRef.current = timer.reset;

  const currentPuzzle = puzzles[roundIndex] ?? null;

  const setupRound = useCallback(
    (puzzle: EmojiPuzzle, elapsedAtStart: number) => {
      setOptions(buildAnswerOptions(puzzle));
      setEliminatedOptions([]);
      setTypedGuess('');
      setHintsUsed(0);
      setWrongOption(null);
      setRoundStatus('active');
      setRoundStartElapsed(elapsedAtStart);
    },
    []
  );

  const startNewSession = useCallback(
    (targetCategory?: EmojiCategoryId) => {
      const nextCat = targetCategory ?? category;
      setCategory(nextCat);
      setPhase('loading');
      setFinalResult(null);
      setScore(0);
      setLastPointsEarned(null);
      setStreak(0);
      setBestStreak(0);
      setSolvedCount(0);
      setTotalHintsUsed(0);
      setRoundIndex(0);
      resetTimerRef.current(0);
      onScoreUpdate?.(0);

      const picked = pickSessionPuzzles(nextCat, TOTAL_ROUNDS);
      setPuzzles(picked);
      setupRound(picked[0], 0);
    },
    [category, onScoreUpdate, setupRound]
  );

  useEffect(() => {
    startNewSession('all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== 'loading') return;
    const id = window.setTimeout(() => {
      setPhase('playing');
      startTimerRef.current();
    }, 340);
    return () => window.clearTimeout(id);
  }, [phase]);

  const finishGame = useCallback(
    (
      finalScore: number,
      finalSolved: number,
      finalBestStreak: number,
      finalHints: number
    ) => {
      timer.pause();
      soundEngine.win();
      const won = finalSolved >= Math.ceil(TOTAL_ROUNDS / 2);
      const summary =
        finalSolved === TOTAL_ROUNDS
          ? 'Flawless sweep! You decoded every emoji puzzle in the arena.'
          : finalSolved >= 4
            ? 'Sharp instincts for campus romance and pop-culture emoji codes.'
            : 'Nice warm-up! Try another category to climb your high score.';

      const result: GameResultData = {
        gameId: 'emoji-decode',
        title:
          finalSolved === TOTAL_ROUNDS
            ? 'Emoji Quiz Champion'
            : 'Emoji Decode Complete',
        score: finalScore,
        won,
        durationSeconds: timer.elapsedSeconds,
        summary,
        details: [
          { label: 'Solved', value: `${finalSolved} / ${TOTAL_ROUNDS}` },
          { label: 'Best Streak', value: `${finalBestStreak}x` },
          { label: 'Hints Used', value: `${finalHints}` },
          {
            label: 'Category',
            value:
              EMOJI_CATEGORIES.find((c) => c.id === category)?.label ?? 'All Mix',
          },
        ],
        timestamp: Date.now(),
      };

      setFinalResult(result);
      setPhase('result');
      onComplete?.(result);
    },
    [category, onComplete, timer]
  );

  const advanceRound = useCallback(() => {
    soundEngine.tap();
    setLastPointsEarned(null);
    if (roundIndex + 1 >= puzzles.length) {
      finishGame(score, solvedCount, bestStreak, totalHintsUsed);
      return;
    }
    const nextIdx = roundIndex + 1;
    setRoundIndex(nextIdx);
    setupRound(puzzles[nextIdx], timer.elapsedSeconds);
  }, [
    bestStreak,
    finishGame,
    puzzles,
    roundIndex,
    score,
    setupRound,
    solvedCount,
    timer.elapsedSeconds,
    totalHintsUsed,
  ]);

  const submitAnswer = useCallback(
    (guessText: string, typedAnswer: boolean) => {
      if (!currentPuzzle || phase !== 'playing' || roundStatus !== 'active') return;
      if (!guessText.trim()) return;

      if (isGuessCorrect(guessText, currentPuzzle.answer)) {
        soundEngine.correct();
        const nextStreak = streak + 1;
        const nextBestStreak = Math.max(bestStreak, nextStreak);
        const roundSeconds = Math.max(1, timer.elapsedSeconds - roundStartElapsed);
        const gained = scoreEmojiRound({
          hintsUsed,
          streakAfterWin: nextStreak,
          roundSeconds,
          typedAnswer,
        });
        const nextScore = score + gained;
        setScore(nextScore);
        setLastPointsEarned(gained);
        setStreak(nextStreak);
        setBestStreak(nextBestStreak);
        setSolvedCount((prev) => prev + 1);
        setRoundStatus('solved');
        onScoreUpdate?.(nextScore);
      } else {
        soundEngine.miss();
        setStreak(0);
        setShaking(true);
        if (!typedAnswer) {
          setWrongOption(guessText);
          setEliminatedOptions((prev) =>
            prev.includes(guessText) ? prev : [...prev, guessText]
          );
        }
        window.setTimeout(() => {
          setShaking(false);
          setWrongOption(null);
        }, 320);
      }
    },
    [
      bestStreak,
      currentPuzzle,
      hintsUsed,
      onScoreUpdate,
      phase,
      roundStartElapsed,
      roundStatus,
      score,
      streak,
      timer.elapsedSeconds,
    ]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitAnswer(typedGuess, true);
  };

  const handleHint = () => {
    if (!currentPuzzle || phase !== 'playing' || roundStatus !== 'active') return;
    if (hintsUsed >= 2) return;

    soundEngine.hint();
    const nextHint = hintsUsed + 1;
    setHintsUsed(nextHint);
    setTotalHintsUsed((prev) => prev + 1);

    // Tier 2 hint eliminates two wrong answer options
    if (nextHint === 2) {
      const remainingWrong = options.filter(
        (opt) => opt !== currentPuzzle.answer && !eliminatedOptions.includes(opt)
      );
      const toRemove = remainingWrong.slice(0, 2);
      setEliminatedOptions((prev) => [...prev, ...toRemove]);
    }
  };

  const handleSkip = () => {
    if (phase !== 'playing' || roundStatus !== 'active') return;
    soundEngine.miss();
    setStreak(0);
    setRoundStatus('skipped');
  };

  const progressPercent = Math.round(
    ((roundIndex + (roundStatus === 'active' ? 0 : 1)) / TOTAL_ROUNDS) * 100
  );

  return (
    <GameLayout
      header={
        <GameHeader
          title="Emoji Decode"
          subtitle="Guess the movie, song or campus crush phrase!"
          titleIcon={
            <Crown
              className="h-5 w-5 sm:h-6 sm:w-6 text-[#FBBF24] -rotate-12"
              aria-hidden="true"
            />
          }
          onBack={onBack}
          onRestart={() => startNewSession()}
          scoreLabel={formatScore(score)}
          timeLabel={formatTime(timer.elapsedSeconds)}
        />
      }
    >
      {phase === 'loading' && (
        <GameLoading
          title="Emoji Decode"
          subtitle="Shuffling campus crush emojis..."
          illustration={<EmojiDecodeIllustration className="w-20 h-20" />}
        />
      )}

      {phase === 'playing' && currentPuzzle && (
        <div className="mx-auto w-full max-w-3xl flex flex-1 flex-col gap-5">
          {/* Category Selector Bar */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-[#260B2C]/90 p-1.5 border border-[#FF2997]/40 shadow-[0_0_16px_rgba(255,41,151,0.12)]">
            {EMOJI_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    if (cat.id !== category) {
                      soundEngine.tap();
                      startNewSession(cat.id);
                    }
                  }}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                    active
                      ? 'cc-glow-btn text-[#FFF1F5]'
                      : 'text-[#E5C3D8] hover:text-[#FFF1F5] hover:bg-[#31103A]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center gap-3">
            <span className="cc-font-mono text-xs font-semibold text-[#FF85BE] whitespace-nowrap">
              Round {roundIndex + 1}/{TOTAL_ROUNDS}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#260B2C] border border-[#FF2997]/30">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#9236BD] via-[#FF2997] to-[#FF85BE] transition-[width] duration-300"
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>
            <span className="text-xs font-medium text-[#E5C3D8] whitespace-nowrap">
              {currentPuzzle.categoryLabel}
            </span>
          </div>

          {/* Centerpiece Emoji Quiz Card + Floating Dashed Hint Box */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-4">
            <div
              className={`relative rounded-[26px] bg-[#FFF1F5] p-6 sm:p-8 border-[3px] border-[#FF2997] shadow-[0_0_32px_rgba(255,41,151,0.34),inset_0_0_0_4px_rgba(255,133,190,0.35)] text-center ${
                shaking ? 'cc-animate-shake' : ''
              }`}
            >
              {/* Floating +points pop */}
              {lastPointsEarned !== null && (
                <div className="cc-animate-score-rise pointer-events-none absolute -top-4 right-5 rounded-full bg-[#FF2997] px-3 py-1 text-sm font-bold cc-font-mono text-[#FFF1F5] shadow-[0_0_16px_rgba(255,41,151,0.65)]">
                  +{lastPointsEarned} pts
                </div>
              )}

              <div
                className="flex items-center justify-center gap-6 sm:gap-9 text-5xl sm:text-6xl select-none py-2"
                aria-label={`Emoji clue: ${currentPuzzle.emojis.join(' ')}`}
              >
                {currentPuzzle.emojis.map((emoji, idx) => (
                  <span
                    key={`${currentPuzzle.id}-${idx}`}
                    className="cc-animate-emoji inline-block drop-shadow-[0_6px_8px_rgba(25,8,25,0.2)]"
                    style={{ animationDelay: `${idx * 240}ms` }}
                  >
                    {emoji}
                  </span>
                ))}
              </div>

              {hintsUsed >= 1 && (
                <p className="mt-4 rounded-xl bg-[#260B2C]/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#260B2C] cc-animate-pop">
                  Hint: {currentPuzzle.hint}
                  {hintsUsed >= 2 && (
                    <span className="ml-1.5 text-[#FF2997]">
                      (Starts with &ldquo;{currentPuzzle.answer[0]}&rdquo;)
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Dashed Hint Action Box (matches panel 1 of reference) */}
            <button
              type="button"
              onClick={handleHint}
              disabled={roundStatus !== 'active' || hintsUsed >= 2}
              className="flex sm:flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#FF85BE]/65 bg-[#260B2C]/85 px-5 py-3.5 sm:h-32 sm:w-28 text-[#FFF1F5] hover:border-[#FF2997] hover:bg-[#31103A] transition-colors disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
            >
              <Lightbulb
                className="h-6 w-6 text-[#FBBF24]"
                aria-hidden="true"
              />
              <span className="text-sm font-bold">
                {hintsUsed === 0
                  ? 'Hint'
                  : hintsUsed === 1
                    ? '50 / 50'
                    : 'Used'}
              </span>
              <span className="text-[11px] cc-font-mono text-[#FF85BE]">
                {hintsUsed < 2 ? '-20 pts' : '2/2'}
              </span>
            </button>
          </div>

          {/* Solved / Skipped Banner OR Input + Answer Options */}
          {roundStatus !== 'active' ? (
            <div className="cc-panel-glow cc-animate-pop rounded-3xl p-5 sm:p-6 text-center">
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF85BE]">
                <Sparkles className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                <span>
                  {roundStatus === 'solved'
                    ? `Spot on! "${currentPuzzle.answer}"`
                    : `Answer: "${currentPuzzle.answer}"`}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#FFF1F5]">
                {currentPuzzle.revealNote}
              </p>
              <div className="mt-4 max-w-xs mx-auto">
                <GameButton variant="primary" fullWidth onClick={advanceRound}>
                  <span>
                    {roundIndex + 1 >= TOTAL_ROUNDS
                      ? 'See Final Score'
                      : 'Next Puzzle'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </GameButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Glowing Type-Your-Answer Input Bar (+20 typed bonus) */}
              <form
                onSubmit={handleFormSubmit}
                className="relative flex items-center rounded-full bg-[#260B2C]/95 border-[1.5px] border-[#FF2997]/65 p-1.5 pl-5 shadow-[0_0_20px_rgba(255,41,151,0.18)] focus-within:border-[#FF2997] focus-within:shadow-[0_0_24px_rgba(255,41,151,0.34)] transition-shadow"
              >
                <input
                  type="text"
                  value={typedGuess}
                  onChange={(e) => setTypedGuess(e.target.value)}
                  placeholder="Type your answer... (+20 bonus)"
                  aria-label="Type your emoji decode answer"
                  className="w-full bg-transparent text-sm sm:text-base text-[#FFF1F5] placeholder:text-[#AB82A5] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Submit typed answer"
                  className="cc-glow-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#FFF1F5] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF1F5]"
                >
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </form>

              {/* Quick-Pick Multiple Choice Answer Arena */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {options.map((opt) => {
                  const isEliminated = eliminatedOptions.includes(opt);
                  const isWrongFlash = wrongOption === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isEliminated}
                      onClick={() => submitAnswer(opt, false)}
                      className={`min-h-[48px] rounded-2xl border px-4 py-2.5 text-sm sm:text-base font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997] ${
                        isWrongFlash
                          ? 'bg-[#FF2997]/30 border-[#FF2997] text-[#FFF1F5]'
                          : isEliminated
                            ? 'bg-[#190819]/50 border-[#9236BD]/20 text-[#AB82A5]/45 line-through'
                            : 'bg-[#260B2C]/90 border-[#FF2997]/40 text-[#FFF1F5] hover:border-[#FF2997] hover:bg-[#31103A] hover:shadow-[0_0_16px_rgba(255,41,151,0.22)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Streak, Score & Skip Strip */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#FFF1F5]">
                    <Flame
                      className={`h-4 w-4 ${
                        streak > 0
                          ? 'text-[#FF2997] fill-[#FF85BE]'
                          : 'text-[#AB82A5]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Streak:</span>
                    <span className="cc-font-mono text-[#FF85BE]">{streak}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-[#FFF1F5]">
                    <Target className="h-4 w-4 text-[#FF2997]" aria-hidden="true" />
                    <span>Score:</span>
                    <span className="cc-font-mono text-[#FF85BE]">
                      {formatScore(score)}
                    </span>
                  </span>
                </div>

                <GameButton variant="ghost" size="sm" onClick={handleSkip}>
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Skip</span>
                </GameButton>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && finalResult && (
        <GameResult
          result={finalResult}
          bestScore={bestScore}
          isNewBest={finalResult.score > (bestScore ?? 0)}
          illustration={<EmojiDecodeIllustration className="w-24 h-24" />}
          onRestart={() => startNewSession()}
          onExit={onBack}
        />
      )}
    </GameLayout>
  );
}
