import { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Crown, Heart, Play, Sparkles, Users } from 'lucide-react';
import type { GameComponentProps, GamePhase, GameResultData } from '../../types';
import { GameLayout } from '../../components/GameLayout';
import { GameHeader } from '../../components/GameHeader';
import { GameButton } from '../../components/GameButton';
import { GameResult } from '../../components/GameResult';
import { GameLoading } from '../../components/GameLoading';
import {
  LoveTicTacToeIllustration,
  WinkingHeartMascot,
} from '../../components/NotebookIllustrations';
import { useGameTimer, formatTime } from '../../utils/timer';
import { soundEngine } from '../../utils/sound';
import {
  calculateMatchScore,
  checkBoardWinner,
  chooseBotMove,
  type CellValue,
  type Mark,
  type TicTacToeMode,
} from './logic';

const MODE_OPTIONS: Array<{
  id: TicTacToeMode;
  label: string;
  icon: 'users' | 'heart' | 'crown' | 'play';
}> = [
  { id: 'chill', label: 'Chill Bot', icon: 'users' },
  { id: 'flirty', label: 'Flirty Bot', icon: 'heart' },
  { id: 'cupid-pro', label: 'Cupid Pro', icon: 'crown' },
  { id: 'pass-and-play', label: 'Pass & Play', icon: 'play' },
];

const MAX_ROUNDS = 3;

function ModeIcon({ icon }: { icon: 'users' | 'heart' | 'crown' | 'play' }) {
  if (icon === 'users') return <Users className="h-3.5 w-3.5" aria-hidden="true" />;
  if (icon === 'heart') return <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />;
  if (icon === 'crown') return <Crown className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />;
  return <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />;
}

function GlowingHeartMark({ highlight }: { highlight: boolean }) {
  return (
    <svg
      viewBox="0 0 68 68"
      className={`h-13 w-13 sm:h-15 sm:w-15 cc-animate-pop drop-shadow-[0_0_12px_rgba(255,41,151,0.75)] ${
        highlight ? 'scale-110' : ''
      } transition-transform duration-200`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="tttHeartFill" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FF85BE" />
          <stop offset="50%" stopColor="#FF2997" />
          <stop offset="100%" stopColor="#C11270" />
        </radialGradient>
      </defs>
      <path
        d="M34 56 C34 56, 11 41, 11 24.5 C11 16.5, 17.2 11.5, 24 11.5 C28.6 11.5, 32.1 14.2, 34 17.8 C35.9 14.2, 39.4 11.5, 44 11.5 C50.8 11.5, 57 16.5, 57 24.5 C57 41, 34 56, 34 56 Z"
        fill="url(#tttHeartFill)"
        stroke={highlight ? '#FFF1F5' : '#FF85BE'}
        strokeWidth={highlight ? '3' : '2'}
        strokeLinejoin="round"
      />
      <path
        d="M19.5 22.5 C19.5 18.8, 22.4 16.6, 25.5 17.2"
        stroke="#FFF1F5"
        strokeWidth="2.8"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GlowingCrossMark({ highlight }: { highlight: boolean }) {
  return (
    <svg
      viewBox="0 0 68 68"
      className={`h-12 w-12 sm:h-14 sm:w-14 cc-animate-pop drop-shadow-[0_0_10px_rgba(255,241,245,0.55)] ${
        highlight ? 'scale-110' : ''
      } transition-transform duration-200`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M17 17 L51 51"
        stroke={highlight ? '#FF85BE' : '#FFF1F5'}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M51 17 L17 51"
        stroke={highlight ? '#FF85BE' : '#FFF1F5'}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WinningStrikeOverlay({ line }: { line: number[] }) {
  const cellCenter = (index: number) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    return {
      x: col * 100 + 50,
      y: row * 100 + 50,
    };
  };
  const start = cellCenter(line[0]);
  const end = cellCenter(line[2]);

  return (
    <svg
      viewBox="0 0 300 300"
      className="pointer-events-none absolute inset-0 h-full w-full z-10 cc-animate-pop"
      aria-hidden="true"
    >
      <line
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke="#FF2997"
        strokeWidth="12"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <line
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke="#FFF1F5"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LoveTicTacToeGame({
  onBack,
  onComplete,
  onScoreUpdate,
  bestScore,
}: GameComponentProps) {
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [mode, setMode] = useState<TicTacToeMode>('chill');
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>('heart');
  const [roundNumber, setRoundNumber] = useState(1);
  const [heartWins, setHeartWins] = useState(0);
  const [crossWins, setCrossWins] = useState(0);
  const [draws, setDraws] = useState(0);
  const [roundWinner, setRoundWinner] = useState<Mark | 'draw' | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [finalResult, setFinalResult] = useState<GameResultData | null>(null);

  const timer = useGameTimer({ mode: 'stopwatch', autoStart: false });
  const startTimerRef = useRef(timer.start);
  const resetTimerRef = useRef(timer.reset);
  startTimerRef.current = timer.start;
  resetTimerRef.current = timer.reset;

  const startNewMatch = useCallback(
    (targetMode?: TicTacToeMode) => {
      const nextMode = targetMode ?? mode;
      setMode(nextMode);
      setPhase('loading');
      setFinalResult(null);
      setBoard(Array(9).fill(null));
      setTurn('heart');
      setRoundNumber(1);
      setHeartWins(0);
      setCrossWins(0);
      setDraws(0);
      setRoundWinner(null);
      setWinningLine(null);
      setBotThinking(false);
      resetTimerRef.current(0);
      onScoreUpdate?.(0);
    },
    [mode, onScoreUpdate]
  );

  useEffect(() => {
    startNewMatch('chill');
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

  const finishMatch = useCallback(
    (hWins: number, cWins: number, drawCount: number) => {
      timer.pause();
      const score = calculateMatchScore({
        heartWins: hWins,
        draws: drawCount,
        mode,
      });
      onScoreUpdate?.(score);

      const isPassAndPlay = mode === 'pass-and-play';
      const won = hWins > cWins;
      if (won || hWins === cWins) {
        soundEngine.win();
      } else {
        soundEngine.miss();
      }

      const title = isPassAndPlay
        ? hWins > cWins
          ? 'Hearts Claim the Match!'
          : cWins > hWins
            ? 'Crosses Claim the Match!'
            : 'All Tied Up!'
        : hWins > cWins
          ? 'Victory! 3 in a Row'
          : hWins === cWins
            ? 'Friendly Draw'
            : 'Bot Took the Set';

      const summary = isPassAndPlay
        ? 'Three quick rounds on one glowing board — ready for a rematch?'
        : hWins > cWins
          ? 'You outplayed the board and locked in the Campus Crush crown.'
          : hWins === cWins
            ? 'Neck and neck across the match. Ready for a tie-breaker?'
            : 'The bot snagged a sharp diagonal. Take the center square next round!';

      const result: GameResultData = {
        gameId: 'love-tic-tac-toe',
        title,
        score,
        won,
        durationSeconds: timer.elapsedSeconds,
        summary,
        details: [
          {
            label: isPassAndPlay ? 'Hearts Wins' : 'Your Wins',
            value: `${hWins}`,
          },
          {
            label: isPassAndPlay ? 'Crosses Wins' : 'Bot Wins',
            value: `${cWins}`,
          },
          { label: 'Draws', value: `${drawCount}` },
          {
            label: 'Mode',
            value: MODE_OPTIONS.find((m) => m.id === mode)?.label ?? mode,
          },
        ],
        timestamp: Date.now(),
      };

      setFinalResult(result);
      setPhase('result');
      onComplete?.(result);
    },
    [mode, onComplete, onScoreUpdate, timer]
  );

  const applyMove = useCallback(
    (index: number, mark: Mark, currentBoard: CellValue[]) => {
      if (currentBoard[index] !== null) return;

      const nextBoard = [...currentBoard];
      nextBoard[index] = mark;
      setBoard(nextBoard);
      soundEngine.pop();

      const check = checkBoardWinner(nextBoard);
      if (check.winner) {
        setRoundWinner(check.winner);
        setWinningLine(check.line);

        const nextHeartWins = heartWins + (check.winner === 'heart' ? 1 : 0);
        const nextCrossWins = crossWins + (check.winner === 'cross' ? 1 : 0);
        const nextDraws = draws + (check.winner === 'draw' ? 1 : 0);

        setHeartWins(nextHeartWins);
        setCrossWins(nextCrossWins);
        setDraws(nextDraws);

        const updatedScore = calculateMatchScore({
          heartWins: nextHeartWins,
          draws: nextDraws,
          mode,
        });
        onScoreUpdate?.(updatedScore);

        if (check.winner === 'heart') {
          soundEngine.correct();
        } else if (check.winner === 'cross') {
          soundEngine.miss();
        } else {
          soundEngine.hint();
        }
      } else {
        setTurn(mark === 'heart' ? 'cross' : 'heart');
      }
    },
    [crossWins, draws, heartWins, mode, onScoreUpdate]
  );

  useEffect(() => {
    if (
      phase !== 'playing' ||
      mode === 'pass-and-play' ||
      turn !== 'cross' ||
      roundWinner !== null
    ) {
      setBotThinking(false);
      return;
    }

    setBotThinking(true);
    const timeoutId = window.setTimeout(() => {
      const moveIdx = chooseBotMove(board, mode, 'cross');
      setBotThinking(false);
      if (moveIdx !== -1) {
        applyMove(moveIdx, 'cross', board);
      }
    }, 450);

    return () => window.clearTimeout(timeoutId);
  }, [applyMove, board, mode, phase, roundWinner, turn]);

  const handleCellClick = (idx: number) => {
    if (phase !== 'playing' || roundWinner !== null || botThinking) return;
    if (mode !== 'pass-and-play' && turn !== 'heart') return;
    applyMove(idx, turn, board);
  };

  const handleNextRound = () => {
    soundEngine.tap();
    const matchOver =
      heartWins >= 2 || crossWins >= 2 || roundNumber >= MAX_ROUNDS;

    if (matchOver) {
      finishMatch(heartWins, crossWins, draws);
      return;
    }

    const nextRound = roundNumber + 1;
    setRoundNumber(nextRound);
    setBoard(Array(9).fill(null));
    setRoundWinner(null);
    setWinningLine(null);
    setTurn(nextRound % 2 === 0 ? 'cross' : 'heart');
  };

  const isPassAndPlay = mode === 'pass-and-play';
  const isMatchClinched =
    roundWinner !== null &&
    (heartWins >= 2 || crossWins >= 2 || roundNumber >= MAX_ROUNDS);

  const turnHeadline = roundWinner
    ? roundWinner === 'draw'
      ? 'Draw Round'
      : roundWinner === 'heart'
        ? isPassAndPlay
          ? 'Hearts Win!'
          : 'You Win!'
        : isPassAndPlay
          ? 'Crosses Win!'
          : 'Bot Wins'
    : botThinking
      ? 'Bot Thinking'
      : turn === 'heart'
        ? isPassAndPlay
          ? "Hearts' Turn"
          : 'Your Turn'
        : isPassAndPlay
          ? "Crosses' Turn"
          : "Bot's Turn";

  const turnSubtext = roundWinner
    ? roundWinner === 'draw'
      ? 'Every square filled — try again!'
      : 'Three in a row lit up the board!'
    : botThinking
      ? 'Plotting the next counter-move...'
      : 'Make your move on the board...';

  return (
    <GameLayout
      header={
        <GameHeader
          title="Love Tic-Tac-Toe"
          subtitle="Get 3 in a row!"
          onBack={onBack}
          onRestart={() => startNewMatch()}
          customScoreboard={
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#260B2C]/95 border border-[#FF2997]/45 px-3.5 py-1.5 text-xs sm:text-sm cc-font-mono font-semibold text-[#FFF1F5] shadow-[0_0_12px_rgba(255,41,151,0.16)]">
                <Crown className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                <span>
                  {isPassAndPlay ? '♥' : 'You'}: {heartWins}
                </span>
                <span className="text-[#FF2997]/70" aria-hidden="true">
                  |
                </span>
                <span>
                  {isPassAndPlay ? '✕' : 'Bot'}: {crossWins}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#260B2C]/95 border border-[#9236BD]/55 px-3 py-1.5 text-xs sm:text-sm cc-font-mono font-semibold text-[#FFF1F5]">
                <Clock className="h-3.5 w-3.5 text-[#FF85BE]" aria-hidden="true" />
                <span>{formatTime(timer.elapsedSeconds)}</span>
              </div>
            </div>
          }
        />
      }
    >
      {phase === 'loading' && (
        <GameLoading
          title="Love Tic-Tac-Toe"
          subtitle="Lighting up the neon heart board..."
          illustration={<LoveTicTacToeIllustration className="w-20 h-20" />}
        />
      )}

      {phase === 'playing' && (
        <div className="mx-auto w-full max-w-4xl flex flex-1 flex-col items-center gap-6">
          {/* Glowing Mode Bar (matches panel 2 master reference) */}
          <div className="w-full max-w-xl flex flex-wrap sm:flex-nowrap items-center justify-center gap-1.5 rounded-full bg-[#260B2C]/95 p-1.5 border border-[#FF2997]/45 shadow-[0_0_20px_rgba(255,41,151,0.16)]">
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (opt.id !== mode) {
                      soundEngine.tap();
                      startNewMatch(opt.id);
                    }
                  }}
                  className={`flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                    active
                      ? 'cc-glow-btn text-[#FFF1F5]'
                      : 'text-[#E5C3D8] hover:text-[#FFF1F5] hover:bg-[#31103A]'
                  }`}
                >
                  <ModeIcon icon={opt.icon} />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Center Glowing Board + Right Turn & Mascot Panel */}
          <div className="w-full flex flex-col md:flex-row items-center md:items-center justify-center gap-6 lg:gap-10">
            {/* Master Neon Glowing 3x3 Board */}
            <div className="relative w-full max-w-[336px] sm:max-w-[360px] rounded-[28px] bg-[#260B2C]/92 p-3 border-2 border-[#FF2997] shadow-[0_0_34px_rgba(255,41,151,0.34),inset_0_0_24px_rgba(255,41,151,0.14)]">
              <div
                className="relative grid grid-cols-3 aspect-square"
                role="grid"
                aria-label="Love Tic-Tac-Toe board"
              >
                {winningLine && <WinningStrikeOverlay line={winningLine} />}

                {board.map((cell, idx) => {
                  const row = Math.floor(idx / 3);
                  const col = idx % 3;
                  const isWinningCell = winningLine?.includes(idx) ?? false;
                  const borderClasses = [
                    row < 2
                      ? 'border-b-2 border-[#FF2997]/75 shadow-[0_2px_10px_rgba(255,41,151,0.22)]'
                      : '',
                    col < 2 ? 'border-r-2 border-[#FF2997]/75' : '',
                  ].join(' ');

                  const canClick =
                    cell === null &&
                    roundWinner === null &&
                    !botThinking &&
                    (isPassAndPlay || turn === 'heart');

                  return (
                    <button
                      key={idx}
                      type="button"
                      role="gridcell"
                      disabled={!canClick}
                      onClick={() => handleCellClick(idx)}
                      aria-label={`Row ${row + 1} Column ${col + 1}${
                        cell ? `, ${cell}` : ', empty'
                      }`}
                      className={`aspect-square flex items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFF1F5] ${borderClasses} ${
                        isWinningCell
                          ? 'bg-[#FF2997]/24'
                          : canClick
                            ? 'hover:bg-[#FF2997]/12 active:bg-[#FF2997]/20'
                            : ''
                      }`}
                    >
                      {cell === 'heart' && (
                        <GlowingHeartMark highlight={isWinningCell} />
                      )}
                      {cell === 'cross' && (
                        <GlowingCrossMark highlight={isWinningCell} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Turn Indicator Card, Round Progress & Winking Mascot */}
            <div className="w-full max-w-[336px] md:w-72 flex flex-col gap-4">
              <div className="cc-panel-glow rounded-3xl p-5 text-center">
                <div className="flex items-center justify-center gap-2.5">
                  <Heart
                    className={`h-6 w-6 text-[#FF2997] fill-[#FF2997] ${
                      roundWinner === null ? 'cc-animate-heartbeat' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <h2 className="cc-font-display text-2xl font-bold text-[#FFF1F5]">
                    {turnHeadline}
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-[#E5C3D8]" aria-live="polite">
                  {turnSubtext}
                </p>

                {/* Round Pips */}
                <div className="mt-4 flex items-center justify-center gap-2">
                  {[1, 2, 3].map((r) => (
                    <span
                      key={r}
                      className={`h-2 rounded-full transition-all duration-200 ${
                        r === roundNumber
                          ? 'w-8 bg-[#FF2997] shadow-[0_0_10px_rgba(255,41,151,0.75)]'
                          : r < roundNumber
                            ? 'w-3 bg-[#FF85BE]'
                            : 'w-3 bg-[#190819] border border-[#FF2997]/40'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs cc-font-mono text-[#AB82A5]">
                  Round {roundNumber} of {MAX_ROUNDS} · Draws: {draws}
                </p>

                {roundWinner !== null && (
                  <div className="mt-4">
                    <GameButton
                      variant="primary"
                      fullWidth
                      onClick={handleNextRound}
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isMatchClinched
                          ? 'See Match Result'
                          : `Play Round ${roundNumber + 1}`}
                      </span>
                    </GameButton>
                  </div>
                )}
              </div>

              {/* Mascot Cheer Accent */}
              <div className="hidden md:flex items-center justify-end pr-2">
                <WinkingHeartMascot className="w-24 h-24 cc-animate-float" />
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'result' && finalResult && (
        <GameResult
          result={finalResult}
          bestScore={bestScore}
          isNewBest={finalResult.score > (bestScore ?? 0)}
          illustration={<WinkingHeartMascot className="w-24 h-24" />}
          onRestart={() => startNewMatch()}
          onExit={onBack}
        />
      )}
    </GameLayout>
  );
}
