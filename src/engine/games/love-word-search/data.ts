export type WordSearchDifficulty = 'easy' | 'classic' | 'cupid';

export interface WordSearchDifficultyConfig {
  id: WordSearchDifficulty;
  label: string;
  size: number;
  wordCount: number;
  multiplier: number;
}

export interface WordSearchPack {
  id: string;
  title: string;
  subtitle: string;
  words: string[];
}

export const WORD_SEARCH_DIFFICULTIES: WordSearchDifficultyConfig[] = [
  { id: 'easy', label: 'Easy 6×6', size: 6, wordCount: 5, multiplier: 1 },
  { id: 'classic', label: 'Classic 8×8', size: 8, wordCount: 6, multiplier: 1.25 },
  { id: 'cupid', label: 'Cupid 9×9', size: 9, wordCount: 8, multiplier: 1.55 },
];

export const WORD_SEARCH_PACKS: WordSearchPack[] = [
  {
    id: 'campus-romance',
    title: 'Campus Crush',
    subtitle: 'Find the love-related words!',
    words: ['LOVE', 'CRUSH', 'HEART', 'SMILE', 'DREAM', 'COUPLE', 'BLUSH', 'SPARK'],
  },
  {
    id: 'library-notes',
    title: 'Library Notes',
    subtitle: 'Quiet tables, shared chargers, and secret glances.',
    words: ['NOTES', 'LATTE', 'STUDY', 'CHARM', 'SWEET', 'BENCH', 'BLOOM', 'ADORE'],
  },
  {
    id: 'friday-glow',
    title: 'Friday Glow',
    subtitle: 'Neon lights, playlists, and late-night campus plans.',
    words: ['DANCE', 'MOVIE', 'PIZZA', 'STARS', 'LAUGH', 'MUSIC', 'NIGHT', 'MAGIC'],
  },
  {
    id: 'cupid-ink',
    title: 'Cupid Ink',
    subtitle: 'Handwritten doodles tucked between pages.',
    words: ['CUPID', 'POEMS', 'WRITE', 'LUCKY', 'FLIRT', 'HONEY', 'ROSES', 'KISSES'],
  },
];
