import type { ReactNode } from 'react';

export interface GameLayoutProps {
  header?: ReactNode;
  children: ReactNode;
  maxWidthClass?: string;
}

export function GameLayout({
  header,
  children,
  maxWidthClass = 'max-w-5xl',
}: GameLayoutProps) {
  return (
    <div className="cc-stage-bg relative min-h-[100dvh] w-full text-[#FFF1F5] flex flex-col overflow-x-hidden">
      {/* Subtle non-interactive floating ambient heart accents */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          className="cc-animate-float absolute left-[5%] top-[24%] h-6 w-6 opacity-25"
          fill="none"
        >
          <path
            d="M16 26 C16 26, 5 18.8, 5 11.6 C5 8.1, 7.7 5.8, 10.9 5.8 C13 5.8, 14.8 7, 16 8.8 C17.2 7, 19 5.8, 21.1 5.8 C24.3 5.8, 27 8.1, 27 11.6 C27 18.8, 16 26, 16 26 Z"
            stroke="#FF2997"
            strokeWidth="2"
            fill="#FF2997"
            fillOpacity="0.2"
          />
        </svg>
        <svg
          viewBox="0 0 32 32"
          className="cc-animate-float absolute right-[6%] top-[34%] h-5 w-5 opacity-25"
          style={{ animationDelay: '1.3s' }}
          fill="none"
        >
          <path
            d="M16 26 C16 26, 5 18.8, 5 11.6 C5 8.1, 7.7 5.8, 10.9 5.8 C13 5.8, 14.8 7, 16 8.8 C17.2 7, 19 5.8, 21.1 5.8 C24.3 5.8, 27 8.1, 27 11.6 C27 18.8, 16 26, 16 26 Z"
            stroke="#FF85BE"
            strokeWidth="2"
          />
        </svg>
        <svg
          viewBox="0 0 32 32"
          className="cc-animate-float absolute left-[10%] bottom-[12%] h-7 w-7 opacity-20"
          style={{ animationDelay: '2.2s' }}
          fill="none"
        >
          <path
            d="M16 26 C16 26, 5 18.8, 5 11.6 C5 8.1, 7.7 5.8, 10.9 5.8 C13 5.8, 14.8 7, 16 8.8 C17.2 7, 19 5.8, 21.1 5.8 C24.3 5.8, 27 8.1, 27 11.6 C27 18.8, 16 26, 16 26 Z"
            fill="#FF2997"
            fillOpacity="0.32"
          />
        </svg>
      </div>

      <div className="relative z-10 flex flex-1 flex-col">
        {header}
        <main
          className={`mx-auto w-full ${maxWidthClass} flex-1 flex flex-col px-4 pt-3 pb-8 sm:px-6 sm:pt-4 sm:pb-10`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
