import {
  WORD_SEARCH_DIFFICULTIES,
  WORD_SEARCH_PACKS,
  type WordSearchDifficulty,
  type WordSearchDifficultyConfig,
  type WordSearchPack,
} from './data';

export interface GridCoord {
  row: number;
  col: number;
}

export interface PlacedWord {
  word: string;
  cells: GridCoord[];
  orientation: 'Horizontal' | 'Vertical' | 'Diagonal';
}

export interface GeneratedWordGrid {
  size: number;
  grid: string[][];
  placedWords: PlacedWord[];
}

interface Direction {
  dr: number;
  dc: number;
  label: 'Horizontal' | 'Vertical' | 'Diagonal';
}

const DIRECTIONS: Direction[] = [
  { dr: 0, dc: 1, label: 'Horizontal' },
  { dr: 1, dc: 0, label: 'Vertical' },
  { dr: 1, dc: 1, label: 'Diagonal' },
  { dr: -1, dc: 1, label: 'Diagonal' },
];

const FILL_LETTERS = 'AEIOURSTLNMDCHPBGWKYF';

export function getDifficultyConfig(
  difficulty: WordSearchDifficulty
): WordSearchDifficultyConfig {
  return (
    WORD_SEARCH_DIFFICULTIES.find((d) => d.id === difficulty) ??
    WORD_SEARCH_DIFFICULTIES[1]
  );
}

export function pickWordPack(excludeId?: string): WordSearchPack {
  const pool = excludeId
    ? WORD_SEARCH_PACKS.filter((p) => p.id !== excludeId)
    : WORD_SEARCH_PACKS;
  return pool[Math.floor(Math.random() * pool.length)] ?? WORD_SEARCH_PACKS[0];
}

function canPlaceWord(
  grid: Array<Array<string | null>>,
  word: string,
  row: number,
  col: number,
  dr: number,
  dc: number,
  size: number
): boolean {
  for (let i = 0; i < word.length; i += 1) {
    const r = row + dr * i;
    const c = col + dc * i;
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    const existing = grid[r][c];
    if (existing !== null && existing !== word[i]) return false;
  }
  return true;
}

export function generateWordSearchGrid(
  words: string[],
  difficulty: WordSearchDifficulty = 'classic'
): GeneratedWordGrid {
  const config = getDifficultyConfig(difficulty);
  const size = config.size;

  // Keep words that comfortably fit inside the selected grid size
  const eligible = words
    .map((w) => w.toUpperCase())
    .filter((w) => w.length <= size)
    .slice(0, config.wordCount);

  const sorted = [...eligible].sort((a, b) => b.length - a.length);

  for (let attempt = 0; attempt < 35; attempt += 1) {
    const grid: Array<Array<string | null>> = Array.from({ length: size }, () =>
      Array<string | null>(size).fill(null)
    );
    const placedWords: PlacedWord[] = [];
    let allPlaced = true;

    for (const word of sorted) {
      let placed = false;
      for (let tries = 0; tries < 140; tries += 1) {
        const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
        const row = Math.floor(Math.random() * size);
        const col = Math.floor(Math.random() * size);

        if (canPlaceWord(grid, word, row, col, dir.dr, dir.dc, size)) {
          const cells: GridCoord[] = [];
          for (let i = 0; i < word.length; i += 1) {
            const r = row + dir.dr * i;
            const c = col + dir.dc * i;
            grid[r][c] = word[i];
            cells.push({ row: r, col: c });
          }
          placedWords.push({ word, cells, orientation: dir.label });
          placed = true;
          break;
        }
      }

      if (!placed) {
        allPlaced = false;
        break;
      }
    }

    if (allPlaced) {
      const filled = grid.map((row) =>
        row.map(
          (ch) =>
            ch ?? FILL_LETTERS[Math.floor(Math.random() * FILL_LETTERS.length)]
        )
      );
      return { size, grid: filled, placedWords };
    }
  }

  // Deterministic horizontal fallback guarantees 100% solvability
  const fallbackGrid: string[][] = Array.from({ length: size }, () =>
    Array.from(
      { length: size },
      () => FILL_LETTERS[Math.floor(Math.random() * FILL_LETTERS.length)]
    )
  );
  const placedWords: PlacedWord[] = [];
  sorted.forEach((word, idx) => {
    if (idx >= size) return;
    const startCol = Math.max(0, Math.floor((size - word.length) / 2));
    const cells: GridCoord[] = [];
    for (let i = 0; i < word.length; i += 1) {
      fallbackGrid[idx][startCol + i] = word[i];
      cells.push({ row: idx, col: startCol + i });
    }
    placedWords.push({ word, cells, orientation: 'Horizontal' });
  });

  return { size, grid: fallbackGrid, placedWords };
}

export function coordKey(c: GridCoord): string {
  return `${c.row}-${c.col}`;
}

export function getCellsAlongLine(
  start: GridCoord,
  end: GridCoord
): GridCoord[] {
  const dr = end.row - start.row;
  const dc = end.col - start.col;

  if (dr === 0 && dc === 0) return [start];

  const isHorizontal = dr === 0;
  const isVertical = dc === 0;
  const isDiagonal = Math.abs(dr) === Math.abs(dc);

  if (!isHorizontal && !isVertical && !isDiagonal) {
    return [];
  }

  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
  const stepC = dc === 0 ? 0 : dc / Math.abs(dc);

  const cells: GridCoord[] = [];
  for (let i = 0; i <= steps; i += 1) {
    cells.push({ row: start.row + stepR * i, col: start.col + stepC * i });
  }
  return cells;
}

export function scoreWordSearch(params: {
  foundCount: number;
  elapsedSeconds: number;
  hintsUsed: number;
  allFound: boolean;
  difficulty: WordSearchDifficulty;
}): number {
  const cfg = getDifficultyConfig(params.difficulty);
  const base = params.foundCount * 75;
  const speedBonus = params.allFound
    ? Math.max(0, Math.round(((150 - params.elapsedSeconds) / 150) * 140))
    : 0;
  const hintPenalty = params.hintsUsed * 25;
  return Math.max(
    50,
    Math.round((base + speedBonus - hintPenalty) * cfg.multiplier)
  );
}
