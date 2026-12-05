import { otherSide, placeMark } from "./game";
import { CELL_COUNT, type Board, type Game, type GameState, type Side } from "./types";

/**
 * How much a Win is worth to the Computer, before the number of Marks it took is subtracted.
 * Larger than the number of Marks a Round can hold, so that a Win always outweighs a Draw
 * and a quicker Win outweighs a later one.
 */
const WIN_SCORE = CELL_COUNT + 1;

/**
 * Whether the Round is waiting on the Computer: the Game is versus the Computer, the Round
 * is still in progress and the Computer's Side is the one to move. This is also when the
 * Board takes no Mark from the person.
 */
export function isComputerTurn(game: Game): boolean {
  if (game.mode !== "vs-computer") return false;
  if (game.round.outcome.status !== "in-progress") return false;

  return game.round.activeSide === otherSide(game.playerSide);
}

/**
 * The Cell the Computer places its next Mark in, or null when the Round is not the
 * Computer's to move.
 *
 * It answers from a Round the Computer opens just as from one the person opens.
 *
 * The Cell is chosen by playing out every continuation of the Round, so the Computer never
 * loses: it takes a Win whenever one exists, blocks the person's Win when it must and
 * otherwise keeps the Round a Draw. Ties go to the lowest Cell index, so no randomness is
 * used and the same Board always yields the same Cell.
 */
export function computerMove(game: Game): number | null {
  if (!isComputerTurn(game)) return null;

  const computerSide = otherSide(game.playerSide);
  const round = game.round;

  let bestCell: number | null = null;
  let bestScore = -Infinity;

  for (const cellIndex of emptyCells(round.board)) {
    const score = scoreRound(placeMark(round, cellIndex), computerSide, 1, false);
    if (score > bestScore) {
      bestScore = score;
      bestCell = cellIndex;
    }
  }

  return bestCell;
}

/**
 * The value of a Round to the Computer: positive when the Computer wins the Round, negative
 * when it loses and zero when it is drawn, with the Marks played so far subtracted so that a
 * quick result counts for more than a slow one. A Round still in progress is worth the best
 * of the Computer's replies, or the worst of the person's, whichever Side moves next.
 */
function scoreRound(
  round: GameState,
  computerSide: Side,
  depth: number,
  computerToMove: boolean,
): number {
  switch (round.outcome.status) {
    case "win":
      return round.outcome.side === computerSide ? WIN_SCORE - depth : depth - WIN_SCORE;
    case "draw":
      return 0;
    default: {
      const scores = emptyCells(round.board).map((cellIndex) =>
        scoreRound(placeMark(round, cellIndex), computerSide, depth + 1, !computerToMove),
      );

      return computerToMove ? Math.max(...scores) : Math.min(...scores);
    }
  }
}

/** The Cells of the Board that are still empty, in reading order. */
function emptyCells(board: Board): number[] {
  return board.reduce<number[]>((cells, cell, cellIndex) => {
    if (cell === null) cells.push(cellIndex);
    return cells;
  }, []);
}
