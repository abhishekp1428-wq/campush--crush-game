import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Heart, Lightbulb, Star } from 'lucide-react';
import type { GameComponentProps, GamePhase, GameResultData } from '../../types';
import { GameLayout } from '../../components/GameLayout';
import { GameHeader } from '../../components/GameHeader';
import { GameResult } from '../../components/GameResult';
import { GameLoading } from '../../components/GameLoading';
import {
  HeartMagnifierIllustration,
  LoveWordSearchIllustration,
} from '../../components/NotebookIllustrations';
import { useGameTimer, formatTime } from '../../utils/timer';
import { formatScore } from '../../utils/scoring';
import { soundEngine } from '../../utils/sound';
import {
  WORD_SEARCH_DIFFICULTIES,
  type WordSearchDifficulty,
  type WordSearchPack,
} from './data';
import {
  coordKey,
  generateWordSearchGrid,
  getCellsAlongLine,
  getDifficultyConfig,
  pickWordPack,
  scoreWordSearch,
  type GeneratedWordGrid,
  type GridCoord,
} from './logic';

export function LoveWordSearchGame({
  onBack,
  onComplete,
  onScoreUpdate,
  bestScore,
}: GameComponentProps) {
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [difficulty, setDifficulty] = useState<WordSearchDifficulty>('classic');
  const [pack, setPack] = useState<WordSearchPack>(() => pickWordPack());
  const [puzzle, setPuzzle] = useState<GeneratedWordGrid>(() =>
    generateWordSearchGrid(pickWordPack().words, 'classic')
  );
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [lastFoundWord, setLastFoundWord] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState<GridCoord | null>(null);
  const [dragEnd, setDragEnd] = useState<GridCoord | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [tapAnchor, setTapAnchor] = useState<GridCoord | null>(null);
  const [hintCellKey, setHintCellKey] = useState<string | null>(null);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [hintWordTarget, setHintWordTarget] = useState<string | null>(null);
  const [hintTier, setHintTier] = useState<0 | 1 | 2>(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [finalResult, setFinalResult] = useState<GameResultData | null>(null);

  const timer = useGameTimer({ mode: 'stopwatch', autoStart: false });
  const startTimerRef = useRef(timer.start);
  const resetTimerRef = useRef(timer.reset);
  startTimerRef.current = timer.start;
  resetTimerRef.current = timer.reset;

  const startNewGame = useCallback(
    (options?: { excludePackId?: string; nextDifficulty?: WordSearchDifficulty }) => {
      const targetDiff = options?.nextDifficulty ?? difficulty;
      const nextPack = pickWordPack(options?.excludePackId);
      setDifficulty(targetDiff);
      setPhase('loading');
      setPack(nextPack);
      setPuzzle(generateWordSearchGrid(nextPack.words, targetDiff));
      setFoundWords([]);
      setLastFoundWord(null);
      setDragStart(null);
      setDragEnd(null);
      setIsDragging(false);
      setTapAnchor(null);
      setHintCellKey(null);
      setHintMessage(null);
      setHintWordTarget(null);
      setHintTier(0);
      setHintsUsed(0);
      setFinalResult(null);
      resetTimerRef.current(0);
      onScoreUpdate?.(0);
    },
    [difficulty, onScoreUpdate]
  );

  useEffect(() => {
    startNewGame({ nextDifficulty: 'classic' });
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

  const foundCellKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const placed of puzzle.placedWords) {
      if (foundWords.includes(placed.word)) {
        placed.cells.forEach((c) => keys.add(coordKey(c)));
      }
    }
    return keys;
  }, [foundWords, puzzle.placedWords]);

  const activeLineCells = useMemo(() => {
    if (!dragStart || !dragEnd) return [];
    return getCellsAlongLine(dragStart, dragEnd);
  }, [dragStart, dragEnd]);

  const activeCellKeys = useMemo(() => {
    const set = new Set<string>(activeLineCells.map(coordKey));
    if (tapAnchor) set.add(coordKey(tapAnchor));
    return set;
  }, [activeLineCells, tapAnchor]);

  const liveScore = scoreWordSearch({
    foundCount: foundWords.length,
    elapsedSeconds: timer.elapsedSeconds,
    hintsUsed,
    allFound: false,
    difficulty,
  });

  const evaluateSelection = useCallback(
    (cells: GridCoord[]) => {
      if (cells.length < 2) return false;
      const forward = cells.map((c) => puzzle.grid[c.row][c.col]).join('');
      const backward = forward.split('').reverse().join('');

      const matched = puzzle.placedWords.find(
        (pw) =>
          !foundWords.includes(pw.word) &&
          (pw.word === forward || pw.word === backward)
      );

      if (!matched) return false;

      const nextFound = [...foundWords, matched.word];
      setFoundWords(nextFound);
      setLastFoundWord(matched.word);
      setTapAnchor(null);

      if (hintWordTarget === matched.word) {
        setHintCellKey(null);
        setHintMessage(null);
        setHintWordTarget(null);
        setHintTier(0);
      }

      const allDone = nextFound.length === puzzle.placedWords.length;
      const nextScore = scoreWordSearch({
        foundCount: nextFound.length,
        elapsedSeconds: timer.elapsedSeconds,
        hintsUsed,
        allFound: allDone,
        difficulty,
      });
      onScoreUpdate?.(nextScore);

      if (allDone) {
        timer.pause();
        soundEngine.win();
        const cfg = getDifficultyConfig(difficulty);
        const result: GameResultData = {
          gameId: 'love-word-search',
          title: `${pack.title} Cleared!`,
          score: nextScore,
          won: true,
          durationSeconds: timer.elapsedSeconds,
          summary: 'You lit up every hidden love word across the board!',
          details: [
            {
              label: 'Words Found',
              value: `${nextFound.length} / ${puzzle.placedWords.length}`,
            },
            { label: 'Difficulty', value: cfg.label },
            { label: 'Hints Used', value: `${hintsUsed}` },
            { label: 'Clear Time', value: formatTime(timer.elapsedSeconds) },
          ],
          timestamp: Date.now(),
        };
        setFinalResult(result);
        setPhase('result');
        onComplete?.(result);
      } else {
        soundEngine.correct();
      }

      return true;
    },
    [
      difficulty,
      foundWords,
      hintWordTarget,
      hintsUsed,
      onComplete,
      onScoreUpdate,
      pack.title,
      puzzle.grid,
      puzzle.placedWords,
      timer,
    ]
  );

  const handleCellPointerDown = (coord: GridCoord) => {
    if (phase !== 'playing') return;
    soundEngine.tap();

    if (tapAnchor && coordKey(tapAnchor) !== coordKey(coord)) {
      const line = getCellsAlongLine(tapAnchor, coord);
      if (line.length >= 2 && evaluateSelection(line)) {
        setDragStart(null);
        setDragEnd(null);
        setIsDragging(false);
        return;
      }
    }

    setDragStart(coord);
    setDragEnd(coord);
    setIsDragging(true);
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStart) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cellEl = el?.closest<HTMLElement>('[data-grid-cell]');
    if (!cellEl) return;
    const row = Number(cellEl.dataset.row);
    const col = Number(cellEl.dataset.col);
    if (Number.isNaN(row) || Number.isNaN(col)) return;
    if (!dragEnd || dragEnd.row !== row || dragEnd.col !== col) {
      setDragEnd({ row, col });
    }
  };

  const finishDrag = useCallback(() => {
    if (!isDragging || !dragStart || !dragEnd) {
      setIsDragging(false);
      return;
    }

    const sameCell = dragStart.row === dragEnd.row && dragStart.col === dragEnd.col;
    if (sameCell) {
      setTapAnchor((prev) =>
        prev && coordKey(prev) === coordKey(dragStart) ? null : dragStart
      );
    } else {
      const cells = getCellsAlongLine(dragStart, dragEnd);
      const ok = evaluateSelection(cells);
      if (!ok) {
        soundEngine.miss();
      }
      setTapAnchor(null);
    }

    setDragStart(null);
    setDragEnd(null);
    setIsDragging(false);
  }, [dragEnd, dragStart, evaluateSelection, isDragging]);

  useEffect(() => {
    if (!isDragging) return;
    const onPointerUp = () => finishDrag();
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [finishDrag, isDragging]);

  const handleHint = () => {
    if (phase !== 'playing') return;
    const remaining = puzzle.placedWords.filter(
      (pw) => !foundWords.includes(pw.word)
    );
    if (remaining.length === 0) return;

    const target =
      (hintWordTarget
        ? remaining.find((pw) => pw.word === hintWordTarget)
        : undefined) ?? remaining[0];

    soundEngine.hint();
    setHintsUsed((prev) => prev + 1);

    if (hintWordTarget !== target.word || hintTier === 0) {
      setHintWordTarget(target.word);
      setHintTier(1);
      setHintCellKey(null);
      setHintMessage(
        `${target.word} runs ${target.orientation.toLowerCase()} from row ${
          target.cells[0].row + 1
        }!`
      );
    } else {
      setHintTier(2);
      const firstCell = target.cells[0];
      setHintCellKey(coordKey(firstCell));
      setHintMessage(
        `Glowing first letter of ${target.word} (${target.orientation.toLowerCase()})!`
      );
    }
  };

  const remainingCount = puzzle.placedWords.length - foundWords.length;
  const gridColsStyle = {
    gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
  };

  return (
    <GameLayout
      header={
        <GameHeader
          title="Love Word Search"
          subtitle={pack.subtitle}
          onBack={onBack}
          onRestart={() => startNewGame({ excludePackId: pack.id })}
          scoreLabel={formatScore(liveScore)}
          timeLabel={formatTime(timer.elapsedSeconds)}
        />
      }
    >
      {phase === 'loading' && (
        <GameLoading
          title="Love Word Search"
          subtitle="Hiding sweet words in the letter grid..."
          illustration={<LoveWordSearchIllustration className="w-20 h-20" />}
        />
      )}

      {phase === 'playing' && (
        <div className="mx-auto w-full max-w-5xl flex flex-1 flex-col items-center gap-5">
          {/* Difficulty Selector Bar */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-[#260B2C]/95 p-1.5 border border-[#FF2997]/45 shadow-[0_0_16px_rgba(255,41,151,0.14)]">
            {WORD_SEARCH_DIFFICULTIES.map((cfg) => {
              const active = difficulty === cfg.id;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => {
                    if (cfg.id !== difficulty) {
                      soundEngine.tap();
                      startNewGame({ nextDifficulty: cfg.id });
                    }
                  }}
                  className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'cc-glow-btn text-[#FFF1F5]'
                      : 'text-[#E5C3D8] hover:text-[#FFF1F5] hover:bg-[#31103A]'
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>

          {/* 3-Column Word Search Arena matching Panel 4 Reference */}
          <div className="w-full grid grid-cols-1 lg:grid-cols-[200px_1fr_200px] items-center justify-items-center gap-5">
            {/* Left Panel: Word List with Glowing Pink Hearts + Hint Pill */}
            <div className="order-2 lg:order-1 w-full max-w-[380px] lg:max-w-none flex flex-col items-center gap-3.5">
              <div className="cc-panel w-full rounded-3xl p-4 sm:p-5">
                <p className="text-xs font-bold text-[#FF85BE] mb-3 text-center lg:text-left">
                  {pack.title} · {foundWords.length}/{puzzle.placedWords.length}
                </p>
                <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                  {puzzle.placedWords.map((pw) => {
                    const isFound = foundWords.includes(pw.word);
                    const isJustFound = lastFoundWord === pw.word;
                    return (
                      <li
                        key={pw.word}
                        className={`flex items-center gap-2 text-sm font-bold tracking-wider transition-all duration-200 ${
                          isJustFound ? 'cc-animate-pop' : ''
                        } ${
                          isFound
                            ? 'text-[#FF85BE]/70 line-through'
                            : 'text-[#FFF1F5]'
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                            isFound
                              ? 'text-[#FF2997] fill-[#FF2997] scale-110'
                              : 'text-[#FF2997] fill-[#FF2997]/40'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{pw.word}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={handleHint}
                className="w-full sm:w-auto lg:w-full inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#260B2C]/95 border border-[#FF2997]/65 px-5 py-2 text-sm font-bold text-[#FFF1F5] shadow-[0_0_16px_rgba(255,41,151,0.22)] hover:bg-[#31103A] hover:border-[#FF2997] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
              >
                <Lightbulb className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                <span>{hintTier === 1 ? 'Glow First Letter' : 'Hint (-25)'}</span>
              </button>
            </div>

            {/* Centerpiece Glowing Blush-Cream Letter Board */}
            <div className="order-1 lg:order-2 w-full max-w-[396px] sm:max-w-[420px] rounded-[28px] bg-[#260B2C] p-2.5 border-2 border-[#FF2997] shadow-[0_0_34px_rgba(255,41,151,0.36),inset_0_0_14px_rgba(255,41,151,0.25)]">
              <div
                onPointerMove={handleGridPointerMove}
                style={gridColsStyle}
                className="grid gap-1 sm:gap-1.5 aspect-square select-none touch-none rounded-[20px] bg-[#FF85BE]/25 p-1.5"
                role="grid"
                aria-label="Love Word Search letter grid"
              >
                {puzzle.grid.map((rowArr, r) =>
                  rowArr.map((letter, c) => {
                    const key = `${r}-${c}`;
                    const isFound = foundCellKeys.has(key);
                    const isActive = activeCellKeys.has(key);
                    const isHint = hintCellKey === key;

                    return (
                      <button
                        key={key}
                        type="button"
                        data-grid-cell="true"
                        data-row={r}
                        data-col={c}
                        onPointerDown={() => handleCellPointerDown({ row: r, col: c })}
                        aria-label={`Row ${r + 1} Column ${c + 1}, letter ${letter}`}
                        className={`flex items-center justify-center rounded-xl font-extrabold transition-all duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997] ${
                          puzzle.size >= 9
                            ? 'text-sm sm:text-base'
                            : puzzle.size >= 8
                              ? 'text-base sm:text-lg'
                              : 'text-lg sm:text-xl'
                        } ${
                          isActive
                            ? 'bg-[#FF2997] text-[#FFF1F5] scale-[0.96] shadow-[0_0_16px_rgba(255,41,151,0.85)]'
                            : isFound
                              ? 'bg-[#FF85BE] text-[#190819] border border-[#FF2997] shadow-[0_0_10px_rgba(255,41,151,0.45)]'
                              : isHint
                                ? 'bg-[#9236BD] text-[#FFF1F5] border-2 border-[#FFF1F5] animate-pulse'
                                : 'bg-[#FFF1F5] text-[#260B2C] hover:bg-[#FFE0EE]'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column: Heart Magnifier Mascot & Live Bubble */}
            <div className="order-3 hidden lg:flex flex-col items-center gap-3 text-center">
              <HeartMagnifierIllustration className="w-28 h-28 cc-animate-float" />
              <div className="cc-panel-glow rounded-2xl px-4 py-3 text-xs font-semibold text-[#FFF1F5] leading-relaxed">
                {hintMessage ? (
                  <span className="text-[#FF85BE]">{hintMessage}</span>
                ) : lastFoundWord ? (
                  <span>
                    Nice catch! Found{' '}
                    <span className="text-[#FF85BE]">{lastFoundWord}</span> —{' '}
                    {remainingCount} left!
                  </span>
                ) : (
                  <span>
                    Find all {remainingCount} love words! Drag or tap start &amp;
                    end letters.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Hint Message Callout */}
          {hintMessage && (
            <p className="lg:hidden rounded-2xl bg-[#260B2C]/90 border border-[#FF2997]/45 px-4 py-2 text-xs font-semibold text-[#FF85BE] text-center cc-animate-pop">
              {hintMessage}
            </p>
          )}

          {/* Bottom Compact Glowing Score & Timer Pill (matches Panel 4) */}
          <div className="inline-flex items-center gap-3 rounded-full bg-[#260B2C]/95 border border-[#FF2997]/50 px-5 py-2 text-xs sm:text-sm cc-font-mono font-semibold text-[#FFF1F5] shadow-[0_0_18px_rgba(255,41,151,0.2)]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#FF85BE]" aria-hidden="true" />
              <span>{formatTime(timer.elapsedSeconds)}</span>
            </span>
            <span className="text-[#FF2997]/65" aria-hidden="true">
              |
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star
                className="h-4 w-4 text-[#FBBF24] fill-[#FBBF24]"
                aria-hidden="true"
              />
              <span>Score: {formatScore(liveScore)}</span>
            </span>
          </div>
        </div>
      )}

      {phase === 'result' && finalResult && (
        <GameResult
          result={finalResult}
          bestScore={bestScore}
          isNewBest={finalResult.score > (bestScore ?? 0)}
          illustration={<HeartMagnifierIllustration className="w-24 h-24" />}
          onRestart={() => startNewGame({ excludePackId: pack.id })}
          onExit={onBack}
        />
      )}
    </GameLayout>
  );
}
