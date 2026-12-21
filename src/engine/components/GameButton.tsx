import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type GameButtonVariant = 'primary' | 'secondary' | 'ghost';
export type GameButtonSize = 'sm' | 'md' | 'lg';

export interface GameButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GameButtonVariant;
  size?: GameButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function GameButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}: GameButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap shrink-0 rounded-full transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2997] focus-visible:ring-offset-2 focus-visible:ring-offset-[#190819] disabled:opacity-45 disabled:active:scale-100';

  const sizes: Record<GameButtonSize, string> = {
    sm: 'min-h-[40px] px-4 py-2 text-xs sm:text-sm',
    md: 'min-h-[44px] px-5 py-2.5 text-sm',
    lg: 'min-h-[48px] px-7 py-3 text-base',
  };

  const variants: Record<GameButtonVariant, string> = {
    primary:
      'cc-glow-btn text-[#FFF1F5] border border-[#FF85BE]/55 hover:brightness-110',
    secondary:
      'bg-[#260B2C]/90 text-[#FFF1F5] border border-[#FF2997]/60 shadow-[0_0_14px_rgba(255,41,151,0.18)] hover:bg-[#31103A] hover:border-[#FF2997] hover:shadow-[0_0_18px_rgba(255,41,151,0.34)]',
    ghost:
      'bg-[#260B2C]/55 text-[#E5C3D8] border border-[#FF85BE]/20 hover:text-[#FFF1F5] hover:bg-[#31103A] hover:border-[#FF2997]/45',
  };

  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
