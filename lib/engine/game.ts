import { CELL_COUNT, type Board, type GameState, type Outcome, type Side, type WinningLine } from "./types";

/** The eight lines of three Cells along which a Win is possible. */
const WINNING_LINES: readonly WinningLine[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const EMPTY_BOARD: Board = [null, null, null, null, null, null, null, null, null];

/** Starts a fresh Round: an empty Board, no Marks placed and Rocket as the active Side. */
export function newGame(): GameState {
  return {
    board: EMPTY_BOARD,
    activeSide: "rocket",
    outcome: { status: "in-progress" },
  };
}

/**
 * Places the active Side's Mark in a Cell.
 *
 * A Mark in an occupied Cell, in a Cell that does not exist, or in any Cell once the
 * Round has ended is rejected: the state is returned unchanged.
 */
export function placeMark(state: GameState, cellIndex: number): GameState {
  if (state.outcome.status !== "in-progress") return state;
  if (!isCellIndex(cellIndex)) return state;
  if (state.board[cellIndex] !== null) return state;

  const side = state.activeSide;
  const board = state.board.map((cell, index) => (index === cellIndex ? side : cell));

  return {
    board,
    activeSide: side === "rocket" ? "asteroid" : "rocket",
    outcome: findOutcome(board, side),
  };
}

/** The outcome of a Round in which `side` has just placed a Mark. */
function findOutcome(board: Board, side: Side): Outcome {
  const line = WINNING_LINES.find(([first, second, third]) =>
    board[first] === side && board[second] === side && board[third] === side,
  );
  if (line) return { status: "win", side, line };

  if (board.every((cell) => cell !== null)) return { status: "draw" };

  return { status: "in-progress" };
}

function isCellIndex(cellIndex: number): boolean {
  return Number.isInteger(cellIndex) && cellIndex >= 0 && cellIndex < CELL_COUNT;
}
