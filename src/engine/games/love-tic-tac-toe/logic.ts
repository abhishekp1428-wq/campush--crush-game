export type Mark = 'heart' | 'cross';
export type CellValue = Mark | null;
export type TicTacToeMode = 'chill' | 'flirty' | 'cupid-pro' | 'pass-and-play';

export interface WinCheck {
  winner: Mark | 'draw' | null;
  line: number[] | null;
}

export const WIN_LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkBoardWinner(board: CellValue[]): WinCheck {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

function getEmptyIndices(board: CellValue[]): number[] {
  const result: number[] = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) result.push(i);
  }
  return result;
}

function findImmediateMove(board: CellValue[], mark: Mark): number | null {
  for (const idx of getEmptyIndices(board)) {
    const copy = [...board];
    copy[idx] = mark;
    if (checkBoardWinner(copy).winner === mark) {
      return idx;
    }
  }
  return null;
}

function minimax(
  board: CellValue[],
  isMaximizing: boolean,
  botMark: Mark,
  playerMark: Mark,
  depth: number
): number {
  const { winner } = checkBoardWinner(board);
  if (winner === botMark) return 10 - depth;
  if (winner === playerMark) return depth - 10;
  if (winner === 'draw') return 0;

  const empty = getEmptyIndices(board);
  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of empty) {
      board[idx] = botMark;
      best = Math.max(best, minimax(board, false, botMark, playerMark, depth + 1));
      board[idx] = null;
    }
    return best;
  }

  let best = Infinity;
  for (const idx of empty) {
    board[idx] = playerMark;
    best = Math.min(best, minimax(board, true, botMark, playerMark, depth + 1));
    board[idx] = null;
  }
  return best;
}

export function chooseBotMove(
  board: CellValue[],
  mode: Exclude<TicTacToeMode, 'pass-and-play'>,
  botMark: Mark = 'cross'
): number {
  const empty = getEmptyIndices(board);
  if (empty.length === 0) return -1;

  const playerMark: Mark = botMark === 'cross' ? 'heart' : 'cross';

  if (mode === 'chill') {
    // Takes obvious wins half the time, otherwise playful random moves
    if (Math.random() < 0.5) {
      const winMove = findImmediateMove(board, botMark);
      if (winMove !== null) return winMove;
    }
    return empty[Math.floor(Math.random() * empty.length)];
  }

  if (mode === 'flirty') {
    const winMove = findImmediateMove(board, botMark);
    if (winMove !== null) return winMove;

    if (Math.random() < 0.78) {
      const blockMove = findImmediateMove(board, playerMark);
      if (blockMove !== null) return blockMove;
    }

    if (board[4] === null && Math.random() < 0.6) return 4;
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // Cupid Pro: full minimax with tie randomization
  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  const copy = [...board];

  for (const idx of empty) {
    copy[idx] = botMark;
    const score = minimax(copy, false, botMark, playerMark, 0);
    copy[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export function calculateMatchScore(params: {
  heartWins: number;
  draws: number;
  mode: TicTacToeMode;
}): number {
  const modeMultiplier: Record<TicTacToeMode, number> = {
    chill: 1,
    flirty: 1.3,
    'cupid-pro': 1.75,
    'pass-and-play': 1.1,
  };
  const raw = params.heartWins * 120 + params.draws * 45;
  return Math.round(raw * modeMultiplier[params.mode]);
}
