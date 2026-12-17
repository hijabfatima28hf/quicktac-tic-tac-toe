import {CellValue, Difficulty, Mark} from '../types';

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

export interface WinCheckResult {
  winner: Mark | 'draw';
  line: number[] | null;
}

export function checkWinner(board: CellValue[]): WinCheckResult | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {winner: board[a] as Mark, line};
    }
  }
  if (board.every((cell) => cell !== null)) {
    return {winner: 'draw', line: null};
  }
  return null;
}

function minimax(
  board: CellValue[],
  depth: number,
  isMaximizing: boolean,
  aiMark: Mark,
  humanMark: Mark
): number {
  const res = checkWinner(board);
  if (res) {
    if (res.winner === aiMark) return 10 - depth;
    if (res.winner === humanMark) return depth - 10;
    return 0;
  }

  let best = isMaximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = isMaximizing ? aiMark : humanMark;
      const val = minimax(board, depth + 1, !isMaximizing, aiMark, humanMark);
      board[i] = null;
      best = isMaximizing ? Math.max(best, val) : Math.min(best, val);
    }
  }
  return best;
}

export function pickAiMove(
  board: CellValue[],
  difficulty: Difficulty,
  aiMark: Mark,
  humanMark: Mark
): number {
  const emptyIndices: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) emptyIndices.push(i);
  }
  if (emptyIndices.length === 0) return -1;

  if (difficulty === 'easy' && Math.random() < 0.7) {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }
  if (difficulty === 'medium' && Math.random() < 0.35) {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  // Optimal minimax with randomized tie-breaking so games feel lively
  const copy = [...board];
  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (const idx of emptyIndices) {
    copy[idx] = aiMark;
    const score = minimax(copy, 0, false, aiMark, humanMark);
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
