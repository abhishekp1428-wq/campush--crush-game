import {
  EMOJI_PUZZLES,
  type EmojiCategoryId,
  type EmojiPuzzle,
} from './data';

export function pickSessionPuzzles(
  category: EmojiCategoryId = 'all',
  count = 6
): EmojiPuzzle[] {
  const filtered =
    category === 'all'
      ? [...EMOJI_PUZZLES]
      : EMOJI_PUZZLES.filter((p) => p.category === category);

  const pool = filtered.length >= count ? [...filtered] : [...EMOJI_PUZZLES];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function buildAnswerOptions(puzzle: EmojiPuzzle): string[] {
  const options = [puzzle.answer, ...puzzle.decoys];
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

export function normalizeGuess(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

export function isGuessCorrect(guess: string, answer: string): boolean {
  const cleanGuess = normalizeGuess(guess);
  const cleanAnswer = normalizeGuess(answer);
  return cleanGuess.length > 0 && cleanGuess === cleanAnswer;
}

export function scoreEmojiRound(params: {
  hintsUsed: number;
  streakAfterWin: number;
  roundSeconds: number;
  typedAnswer: boolean;
}): number {
  const base = 100;
  const typedBonus = params.typedAnswer ? 20 : 0;
  const hintPenalty = params.hintsUsed * 20;
  const streakBonus =
    params.streakAfterWin > 1 ? (params.streakAfterWin - 1) * 15 : 0;
  const speedBonus =
    params.roundSeconds <= 10 ? 30 : params.roundSeconds <= 20 ? 15 : 0;
  return Math.max(40, base + typedBonus - hintPenalty + streakBonus + speedBonus);
}
