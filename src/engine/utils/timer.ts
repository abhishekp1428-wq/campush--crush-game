import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseGameTimerOptions {
  mode?: 'stopwatch' | 'countdown';
  initialSeconds?: number;
  autoStart?: boolean;
  onExpire?: () => void;
}

export interface UseGameTimerReturn {
  seconds: number;
  elapsedSeconds: number;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  reset: (newInitialSeconds?: number) => void;
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function useGameTimer(options: UseGameTimerOptions = {}): UseGameTimerReturn {
  const {
    mode = 'stopwatch',
    initialSeconds = 0,
    autoStart = false,
    onExpire,
  } = options;

  const [seconds, setSeconds] = useState<number>(initialSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(autoStart);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setSeconds((prev) => {
        if (mode === 'countdown') {
          if (prev <= 1) {
            window.clearInterval(intervalId);
            setIsRunning(false);
            onExpireRef.current?.();
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning, mode]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(
    (newInitialSeconds?: number) => {
      const target = newInitialSeconds ?? initialSeconds;
      setSeconds(target);
      setElapsedSeconds(0);
      setIsRunning(false);
    },
    [initialSeconds]
  );

  return {
    seconds,
    elapsedSeconds,
    isRunning,
    start,
    pause,
    reset,
  };
}
