export interface CampusCrushLogoProps {
  showEngineLabel?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

export function CampusCrushLogo({
  showEngineLabel = true,
  compact = false,
  onClick,
}: CampusCrushLogoProps) {
  const content = (
    <div className="flex items-center gap-2.5 select-none">
      {/* Custom Heart + CC Monogram Emblem */}
      <svg
        viewBox="0 0 56 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={compact ? 'h-8 w-10 shrink-0' : 'h-9 w-11 shrink-0'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ccHeartGradA" x1="6" y1="6" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF85BE" />
            <stop offset="55%" stopColor="#FF2997" />
            <stop offset="100%" stopColor="#9236BD" />
          </linearGradient>
          <linearGradient id="ccHeartGradB" x1="22" y1="10" x2="52" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF52AD" />
            <stop offset="100%" stopColor="#FF2997" />
          </linearGradient>
        </defs>
        {/* Back interlocking glowing heart */}
        <path
          d="M21 36 C21 36, 5 26.2, 5 15.2 C5 9.8, 9.2 6, 14.2 6 C17.3 6, 19.6 7.6, 21 9.8 C22.4 7.6, 24.7 6, 27.8 6 C32.8 6, 37 9.8, 37 15.2 C37 26.2, 21 36, 21 36 Z"
          fill="url(#ccHeartGradA)"
          fillOpacity="0.28"
          stroke="url(#ccHeartGradA)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Front heart */}
        <path
          d="M35 39 C35 39, 20 29.8, 20 19.4 C20 14.3, 23.9 10.8, 28.6 10.8 C31.5 10.8, 33.7 12.2, 35 14.3 C36.3 12.2, 38.5 10.8, 41.4 10.8 C46.1 10.8, 50 14.3, 50 19.4 C50 29.8, 35 39, 35 39 Z"
          fill="#260B2C"
          stroke="url(#ccHeartGradB)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Stylized CC monogram */}
        <text
          x="15.5"
          y="24"
          fill="#FFF1F5"
          fontSize="11.5"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-0.5"
        >
          C
        </text>
        <text
          x="30"
          y="28"
          fill="#FF85BE"
          fontSize="12"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-0.5"
        >
          C
        </text>
        {/* Tiny floating accent hearts */}
        <circle cx="46" cy="8" r="1.8" fill="#FF85BE" />
        <circle cx="9" cy="34" r="1.5" fill="#FF2997" />
      </svg>

      <div className="flex items-center gap-2.5 min-w-0">
        <span className="cc-font-display text-base sm:text-lg font-bold leading-tight text-[#FFF1F5] whitespace-nowrap">
          Campus Crush
        </span>

        {showEngineLabel && (
          <>
            <span
              className="hidden sm:inline-block h-4 w-px bg-[#FF2997]/45 shrink-0"
              aria-hidden="true"
            />
            <span className="hidden sm:inline-block text-xs sm:text-sm font-medium text-[#E5C3D8] whitespace-nowrap">
              Games Engine
            </span>
          </>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997]"
        aria-label="Campus Crush Games Engine Home"
      >
        {content}
      </button>
    );
  }

  return content;
}
