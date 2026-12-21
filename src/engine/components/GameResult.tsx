import type { ReactNode } from 'react';
import { ArrowLeft, RotateCcw, Star, Trophy } from 'lucide-react';
import type { GameResultData } from '../types';
import { formatScore } from '../utils/scoring';
import { formatTime } from '../utils/timer';
import { GameButton } from './GameButton';

export interface GameResultProps {
  result: GameResultData;
  isNewBest?: boolean;
  bestScore?: number;
  illustration?: ReactNode;
  onRestart: () => void;
  onExit: () => void;
  extraContent?: ReactNode;
}

export function GameResult({
  result,
  isNewBest = false,
  bestScore,
  illustration,
  onRestart,
  onExit,
  extraContent,
}: GameResultProps) {
  const displayBest = Math.max(bestScore ?? 0, result.score);

  return (
    <section className="cc-animate-pop mx-auto w-full max-w-lg py-3">
      <div className="cc-panel-glow rounded-3xl p-6 sm:p-8 text-center">
        {illustration && (
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center cc-animate-float">
            {illustration}
          </div>
        )}

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2997]/15 border border-[#FF2997]/45 px-3.5 py-1 text-xs font-semibold text-[#FF85BE]">
          <Trophy className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
          <span>
            {isNewBest
              ? 'New Personal Best'
              : result.won
                ? 'Round Complete'
                : 'Nice Try'}
          </span>
        </div>

        <h2 className="cc-font-display cc-text-glow mt-3 text-3xl font-bold text-[#FFF1F5] text-balance">
          {result.title}
        </h2>

        <p className="mt-2 mx-auto max-w-sm text-sm leading-relaxed text-[#E5C3D8]">
          {result.summary}
        </p>

        {/* Glowing Score Display */}
        <div className="mt-6 rounded-2xl bg-[#190819]/80 border border-[#FF2997]/40 p-5">
          <div className="flex items-center justify-center gap-2">
            <Star
              className="h-6 w-6 text-[#FBBF24] fill-[#FBBF24]"
              aria-hidden="true"
            />
            <span className="cc-font-mono text-4xl font-bold text-[#FFF1F5]">
              {formatScore(result.score)}
            </span>
            <span className="text-sm font-semibold text-[#FF85BE] self-end mb-1">
              pts
            </span>
          </div>

          <div className="mt-2 flex items-center justify-center gap-2 text-xs text-[#E5C3D8] cc-font-mono">
            <span>Time {formatTime(result.durationSeconds)}</span>
            <span className="text-[#9236BD]" aria-hidden="true">
              ·
            </span>
            <span>Best {formatScore(displayBest)} pts</span>
          </div>

          {result.details.length > 0 && (
            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#FF2997]/25 pt-4 text-left">
              {result.details.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#260B2C]/85 border border-[#FF85BE]/15 px-3.5 py-2.5"
                >
                  <dt className="text-[11px] font-medium text-[#AB82A5]">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-[#FFF1F5] cc-font-mono">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {extraContent && <div className="mt-5 text-left">{extraContent}</div>}

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <GameButton variant="primary" fullWidth onClick={onRestart}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Play Again</span>
          </GameButton>
          <GameButton variant="secondary" fullWidth onClick={onExit}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Games</span>
          </GameButton>
        </div>
      </div>
    </section>
  );
}
