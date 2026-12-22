import { createElement } from 'react';
import type { GameDefinition, GameId } from './types';
import { EmojiDecodeGame } from './games/emoji-decode/EmojiDecodeGame';
import { LoveTicTacToeGame } from './games/love-tic-tac-toe/LoveTicTacToeGame';
import { DatePlannerGame } from './games/date-planner/DatePlannerGame';
import { LoveWordSearchGame } from './games/love-word-search/LoveWordSearchGame';
import { CampusRaftRallyGame } from './games/campus-raft-rally/CampusRaftRallyGame';
import { CampusRaftRallyIllustration } from './games/campus-raft-rally/CampusRaftRallyIllustration';
import {
  DatePlannerIllustration,
  EmojiDecodeIllustration,
  LoveTicTacToeIllustration,
  LoveWordSearchIllustration,
} from './components/NotebookIllustrations';

export const GAME_REGISTRY: Record<GameId, GameDefinition> = {
  'emoji-decode': {
    id: 'emoji-decode',
    title: 'Emoji Decode',
    subtitle: 'Crack animated emoji clues across campus love, movies & dates.',
    estimatedTime: '2 min',
    mechanicLabel: 'Quiz Arena',
    component: EmojiDecodeGame,
    renderIllustration: (className) =>
      createElement(EmojiDecodeIllustration, { className }),
  },
  'love-tic-tac-toe': {
    id: 'love-tic-tac-toe',
    title: 'Love Tic-Tac-Toe',
    subtitle: 'Glowing neon heart grid with 3 bot levels plus local Pass & Play.',
    estimatedTime: '1 min',
    mechanicLabel: 'Best of 3',
    component: LoveTicTacToeGame,
    renderIllustration: (className) =>
      createElement(LoveTicTacToeIllustration, { className }),
  },
  'date-planner': {
    id: 'date-planner',
    title: 'Date Planner',
    subtitle: 'Pick mood, budget, time & activity to shuffle and save date plans.',
    estimatedTime: '2 min',
    mechanicLabel: 'Date Studio',
    component: DatePlannerGame,
    renderIllustration: (className) =>
      createElement(DatePlannerIllustration, { className }),
  },
  'campus-raft-rally': {
    id: 'campus-raft-rally',
    title: 'Campus Raft Rally',
    subtitle: 'Steer a shared raft, dodge river hazards and time a crew sync surge.',
    estimatedTime: '3 min',
    mechanicLabel: 'River Rally',
    component: CampusRaftRallyGame,
    renderIllustration: (className) =>
      createElement(CampusRaftRallyIllustration, { className }),
  },
  'love-word-search': {
    id: 'love-word-search',
    title: 'Love Word Search',
    subtitle: 'Drag or tap across glowing letter grids in 3 difficulty sizes.',
    estimatedTime: '2 min',
    mechanicLabel: 'Word Board',
    component: LoveWordSearchGame,
    renderIllustration: (className) =>
      createElement(LoveWordSearchIllustration, { className }),
  },
};

export const GAME_LIST: GameDefinition[] = [
  GAME_REGISTRY['emoji-decode'],
  GAME_REGISTRY['love-tic-tac-toe'],
  GAME_REGISTRY['date-planner'],
  GAME_REGISTRY['love-word-search'],
  GAME_REGISTRY['campus-raft-rally'],
];

export function getGameById(id: GameId): GameDefinition {
  return GAME_REGISTRY[id];
}
