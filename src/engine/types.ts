import type { ComponentType, ReactNode } from 'react';

export type GameId =
  | 'emoji-decode'
  | 'love-tic-tac-toe'
  | 'date-planner'
  | 'love-word-search'
  | 'campus-raft-rally';

export type GamePhase = 'loading' | 'playing' | 'result';

export interface GameResultDetail {
  label: string;
  value: string;
}

export interface GameResultData {
  gameId: GameId;
  title: string;
  score: number;
  maxScore?: number;
  won: boolean;
  durationSeconds: number;
  summary: string;
  details: GameResultDetail[];
  timestamp: number;
}

export interface GameCallbacks {
  onBack: () => void;
  onComplete?: (result: GameResultData) => void;
  onScoreUpdate?: (score: number) => void;
}

export interface GameComponentProps extends GameCallbacks {
  bestScore?: number;
}

export interface GameDefinition {
  id: GameId;
  title: string;
  subtitle: string;
  estimatedTime: string;
  mechanicLabel: string;
  component: ComponentType<GameComponentProps>;
  renderIllustration: (className?: string) => ReactNode;
}
