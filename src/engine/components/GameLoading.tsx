import type { ReactNode } from 'react';

export interface GameLoadingProps {
  title: string;
  subtitle?: string;
  illustration?: ReactNode;
}

export function GameLoading({
  title,
  subtitle = 'Setting up your game arena...',
  illustration,
}: GameLoadingProps) {
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center py-16 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="cc-panel-glow rounded-3xl px-8 py-9 flex flex-col items-center max-w-xs w-full">
        {illustration && (
          <div className="cc-animate-sketch mb-4 h-20 w-20 flex items-center justify-center">
            {illustration}
          </div>
        )}
        <p className="cc-font-display text-xl font-bold text-[#FFF1F5]">
          {title}
        </p>
        <p className="mt-1.5 text-sm text-[#FF85BE]">{subtitle}</p>
        <div className="mt-5 h-1.5 w-36 overflow-hidden rounded-full bg-[#190819]">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#9236BD] via-[#FF2997] to-[#FF85BE] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
