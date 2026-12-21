export { GamesEngineShell } from './GamesEngineShell';
export type { GamesEngineShellProps } from './GamesEngineShell';

export { GAME_REGISTRY, GAME_LIST, getGameById } from './GameRegistry';
export { CAMPUS_CRUSH_THEME } from './theme';
export type { CampusCrushTheme } from './theme';

export type {
  GameId,
  GamePhase,
  GameResultData,
  GameResultDetail,
  GameCallbacks,
  GameComponentProps,
  GameDefinition,
} from './types';

export { CampusCrushLogo } from './components/CampusCrushLogo';
export { GameLayout } from './components/GameLayout';
export { GameHeader } from './components/GameHeader';
export { GameButton } from './components/GameButton';
export { GameResult } from './components/GameResult';
export { GameLoading } from './components/GameLoading';

export { EmojiDecodeGame } from './games/emoji-decode/EmojiDecodeGame';
export { LoveTicTacToeGame } from './games/love-tic-tac-toe/LoveTicTacToeGame';
export { DatePlannerGame } from './games/date-planner/DatePlannerGame';
export { LoveWordSearchGame } from './games/love-word-search/LoveWordSearchGame';

export { useGameTimer, formatTime } from './utils/timer';
export {
  calculateTimeBonus,
  calculateStreakBonus,
  formatScore,
  loadBestScores,
  saveBestScore,
} from './utils/scoring';
export { soundEngine } from './utils/sound';
