import { useCallback, useState } from 'react';
import { ArrowLeft, ChevronRight, Star, Trophy, Volume2, VolumeX } from 'lucide-react';
import { GAME_LIST, getGameById } from './GameRegistry';
import type { GameId, GameResultData } from './types';
import { GameLayout } from './components/GameLayout';
import { CampusCrushLogo } from './components/CampusCrushLogo';
import { SketchedHeartDoodle } from './components/NotebookIllustrations';
import {
  formatScore,
  incrementPlayedCount,
  loadBestScores,
  loadPlayedCounts,
  saveBestScore,
  type BestScoreMap,
  type PlayedCountMap,
} from './utils/scoring';
import { soundEngine } from './utils/sound';

export interface GamesEngineShellProps {
  initialGameId?: GameId | null;
  onExitEngine?: () => void;
  onGameComplete?: (result: GameResultData) => void;
  onScoreUpdate?: (gameId: GameId, score: number) => void;
}

export function GamesEngineShell({
  initialGameId = null,
  onExitEngine,
  onGameComplete,
  onScoreUpdate,
}: GamesEngineShellProps) {
  const [activeGameId, setActiveGameId] = useState<GameId | null>(initialGameId);
  const [bestScores, setBestScores] = useState<BestScoreMap>(() => loadBestScores());
  const [playedCounts, setPlayedCounts] = useState<PlayedCountMap>(() =>
    loadPlayedCounts()
  );
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

  const handleOpenGame = useCallback((id: GameId) => {
    soundEngine.pop();
    setActiveGameId(id);
  }, []);

  const handleBackToList = useCallback(() => {
    setActiveGameId(null);
  }, []);

  const handleGameComplete = useCallback(
    (result: GameResultData) => {
      const { bestScores: updatedBest } = saveBestScore(result.gameId, result.score);
      setBestScores(updatedBest);
      setPlayedCounts(incrementPlayedCount(result.gameId));
      onGameComplete?.(result);
    },
    [onGameComplete]
  );

  const handleScoreUpdate = useCallback(
    (score: number) => {
      if (activeGameId) {
        onScoreUpdate?.(activeGameId, score);
      }
    },
    [activeGameId, onScoreUpdate]
  );

  const handleToggleMute = () => {
    const next = soundEngine.toggleMute();
    setMuted(next);
    if (!next) soundEngine.tap();
  };

  if (activeGameId) {
    const definition = getGameById(activeGameId);
    const ActiveGameComponent = definition.component;

    return (
      <ActiveGameComponent
        bestScore={bestScores[activeGameId]}
        onBack={handleBackToList}
        onComplete={handleGameComplete}
        onScoreUpdate={handleScoreUpdate}
      />
    );
  }

  const totalBestPoints = Object.values(bestScores).reduce(
    (sum, val) => sum + (val ?? 0),
    0
  );
  const totalGamesPlayed = Object.values(playedCounts).reduce(
    (sum, val) => sum + (val ?? 0),
    0
  );

  return (
    <GameLayout
      header={
        <header className="sticky top-0 z-30 bg-[#190819]/95">
          <div className="mx-auto flex h-14 sm:h-15 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-2 min-w-0">
              {onExitEngine && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.tap();
                    onExitEngine();
                  }}
                  className="inline-flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-xl text-[#FF85BE] hover:text-[#FFF1F5] hover:bg-[#260B2C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
                  aria-label="Back to Campus Crush"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <CampusCrushLogo showEngineLabel />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {totalBestPoints > 0 && (
                <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#260B2C]/95 border border-[#FF2997]/45 px-3 py-1.5 text-xs cc-font-mono font-semibold text-[#FFF1F5]">
                  <Star
                    className="h-3.5 w-3.5 text-[#FBBF24] fill-[#FBBF24]"
                    aria-hidden="true"
                  />
                  <span>{formatScore(totalBestPoints)} pts</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleToggleMute}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#FF85BE] hover:text-[#FFF1F5] hover:bg-[#260B2C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
                aria-label={muted ? 'Unmute game sounds' : 'Mute game sounds'}
                title={muted ? 'Unmute game sounds' : 'Mute game sounds'}
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          <div className="cc-neon-divider w-full" />
        </header>
      }
    >
      {/* Just Play Hero Header */}
      <section className="pt-3 pb-6 text-center">
        <div className="flex items-center justify-center gap-2.5">
          <SketchedHeartDoodle className="h-6 w-6 -rotate-12" />
          <h1 className="cc-font-display cc-text-glow text-3xl sm:text-4xl font-bold text-[#FFF1F5] tracking-tight text-balance">
            Just Play
          </h1>
          <SketchedHeartDoodle className="h-6 w-6 rotate-12" />
        </div>
        <p className="mt-1.5 text-sm sm:text-base text-[#FF85BE]">
          Pick a Campus Crush mini-game and jump straight in.
        </p>

        {totalGamesPlayed > 0 && (
          <div className="mt-3.5 inline-flex items-center gap-3 rounded-full bg-[#260B2C]/90 border border-[#FF2997]/40 px-4 py-1.5 text-xs cc-font-mono text-[#E5C3D8]">
            <span className="inline-flex items-center gap-1.5 text-[#FFF1F5] font-semibold">
              <Trophy className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
              <span>
                {totalGamesPlayed}{' '}
                {totalGamesPlayed === 1 ? 'round' : 'rounds'} played
              </span>
            </span>
            <span className="text-[#FF2997]/65" aria-hidden="true">
              |
            </span>
            <span className="text-[#FF85BE] font-semibold">
              {formatScore(totalBestPoints)} total best
            </span>
          </div>
        )}
      </section>

      {/* 4 Premium Game Showcase Cards (2x2 on desktop, stacked on mobile) */}
      <nav aria-label="Campus Crush mini-games" className="w-full">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {GAME_LIST.map((game, index) => {
            const best = bestScores[game.id];
            return (
              <li key={game.id}>
                <button
                  type="button"
                  onClick={() => handleOpenGame(game.id)}
                  className="group cc-panel w-full h-full rounded-3xl p-5 sm:p-6 flex items-center gap-4 sm:gap-5 text-left transition-all duration-200 hover:border-[#FF2997] hover:shadow-[0_0_28px_rgba(255,41,151,0.28)] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
                >
                  {/* Custom Game Illustration */}
                  <div className="shrink-0 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-[#190819]/80 border border-[#FF2997]/35 transition-transform duration-200 group-hover:scale-105 group-hover:border-[#FF2997]">
                    {game.renderIllustration('w-16 h-16 sm:w-20 sm:h-20')}
                  </div>

                  {/* Game Info */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="cc-font-mono text-xs font-bold text-[#FF85BE]">
                          0{index + 1}
                        </span>
                        <span className="text-[#9236BD]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-medium text-[#E5C3D8]">
                          {game.mechanicLabel} · {game.estimatedTime}
                        </span>
                      </div>

                      <h2 className="cc-font-display mt-1 text-xl sm:text-2xl font-bold text-[#FFF1F5] group-hover:text-[#FF85BE] transition-colors truncate">
                        {game.title}
                      </h2>

                      <p className="mt-1 text-xs sm:text-sm text-[#E5C3D8] leading-snug">
                        {game.subtitle}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      {typeof best === 'number' && best > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs cc-font-mono font-semibold text-[#FBBF24]">
                          <Star
                            className="h-3.5 w-3.5 fill-[#FBBF24]"
                            aria-hidden="true"
                          />
                          <span>Best {formatScore(best)}</span>
                        </span>
                      ) : (
                        <span className="text-xs text-[#AB82A5]">Ready to play</span>
                      )}

                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FF2997]/20 border border-[#FF2997]/60 px-3.5 py-1 text-xs font-bold text-[#FFF1F5] group-hover:bg-[#FF2997] group-hover:shadow-[0_0_16px_rgba(255,41,151,0.55)] transition-all whitespace-nowrap">
                        <span>Play</span>
                        <ChevronRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </GameLayout>
  );
}
