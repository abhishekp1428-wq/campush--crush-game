import { useState, type ReactNode } from 'react';
import { ArrowLeft, Clock, Home, RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/sound';
import { CampusCrushLogo } from './CampusCrushLogo';
import { SketchedHeartDoodle } from './NotebookIllustrations';

export interface GameHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onRestart?: () => void;
  scoreLabel?: string;
  timeLabel?: string;
  customScoreboard?: ReactNode;
  titleIcon?: ReactNode;
  showSubBar?: boolean;
}

export function GameHeader({
  title,
  subtitle,
  onBack,
  onRestart,
  scoreLabel,
  timeLabel,
  customScoreboard,
  titleIcon,
  showSubBar = true,
}: GameHeaderProps) {
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

  const handleToggleMute = () => {
    const next = soundEngine.toggleMute();
    setMuted(next);
    if (!next) {
      soundEngine.tap();
    }
  };

  return (
    <div className="w-full shrink-0">
      {/* Branded Top Bar matching Campus Crush Games Engine master header */}
      <header className="sticky top-0 z-30 bg-[#190819]/95">
        <div className="mx-auto flex h-14 sm:h-15 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <CampusCrushLogo
            showEngineLabel
            onClick={() => {
              soundEngine.tap();
              onBack();
            }}
          />

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                onBack();
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#FF85BE] hover:text-[#FFF1F5] hover:bg-[#260B2C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
              aria-label="Games Home"
              title="Games Home"
            >
              <Home className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            </button>

            {onRestart && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  onRestart();
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#FF85BE] hover:text-[#FFF1F5] hover:bg-[#260B2C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
                aria-label="Restart game"
                title="Restart game"
              >
                <RotateCcw className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleMute}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#FF85BE] hover:text-[#FFF1F5] hover:bg-[#260B2C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
              aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
              title={muted ? 'Unmute sounds' : 'Mute sounds'}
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

      {/* Sub-header Bar: Back button, Branded Title Lockup, Glowing Scoreboard */}
      {showSubBar && (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-3.5 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Back Pill Button */}
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                onBack();
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#260B2C]/90 border border-[#FF2997]/50 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#FFF1F5] shadow-[0_0_12px_rgba(255,41,151,0.18)] hover:border-[#FF2997] hover:bg-[#31103A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FF85BE]" aria-hidden="true" />
              <span>Back</span>
            </button>

            {/* Right Scoreboard & Timer Cluster */}
            <div className="flex items-center gap-2 shrink-0">
              {customScoreboard ? (
                customScoreboard
              ) : (
                <>
                  {scoreLabel && (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#260B2C]/95 border border-[#FF2997]/45 px-3 py-1.5 text-xs sm:text-sm cc-font-mono font-semibold text-[#FFF1F5] shadow-[0_0_12px_rgba(255,41,151,0.14)]">
                      <Star
                        className="h-3.5 w-3.5 text-[#FBBF24] fill-[#FBBF24]"
                        aria-hidden="true"
                      />
                      <span>{scoreLabel}</span>
                    </div>
                  )}
                  {timeLabel && (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#260B2C]/95 border border-[#9236BD]/55 px-3 py-1.5 text-xs sm:text-sm cc-font-mono font-semibold text-[#FFF1F5]">
                      <Clock className="h-3.5 w-3.5 text-[#FF85BE]" aria-hidden="true" />
                      <span>{timeLabel}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Centered Expressive Game Title Lockup */}
          <div className="mt-2.5 flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-2.5">
              <SketchedHeartDoodle className="h-5 w-5 sm:h-6 sm:w-6 -rotate-12 opacity-90 shrink-0" />
              {titleIcon && <span className="shrink-0">{titleIcon}</span>}
              <h1 className="cc-font-display cc-text-glow text-2xl sm:text-3xl font-bold tracking-tight text-[#FFF1F5] text-balance">
                {title}
              </h1>
              <SketchedHeartDoodle className="h-5 w-5 sm:h-6 sm:w-6 rotate-12 opacity-90 shrink-0" />
            </div>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#FF85BE]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
