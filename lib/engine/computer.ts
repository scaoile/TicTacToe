import { otherSide, placeRoundMark } from "./game";
import { CELL_COUNT, type Board, type Game, type Round, type Side } from "./types";

/**
 * A source of randomness: a number in [0, 1), exactly as `Math.random` answers. It is handed
 * in by the caller rather than taken from the module, so that Easy and Medium can be tested
 * against the same values every time.
 */
export type Random = () => number;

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
 * It answers from a Round the Computer opens just as from one the person opens, and what it
 * plays depends on the Game's Difficulty:
 *
 * - Easy plays anywhere it likes, taking a Win or blocking a loss only when the arbitrary
 *   Cell it picks happens to be the one; it can be beaten.
 * - Medium takes a Win whenever one is open to it, blocks the person's Win when that is the
 *   threat it must answer, and otherwise plays anywhere it likes.
 * - Hard plays out every continuation of the Round, so it never loses: it takes a Win
 *   whenever one exists, blocks the person's Win when it must and otherwise keeps the Round
 *   a Draw. Ties go to the lowest Cell index, so the same Board always yields the same Cell.
 *
 * `random` is consulted only by Easy and Medium, and only to pick a Cell when the Difficulty
 * has no forced answer; Hard never reads it.
 */
export function computerMove(game: Game, random: Random): number | null {
  if (!isComputerTurn(game)) return null;

  const computerSide = otherSide(game.playerSide);
  const personSide = game.playerSide;
  const round = game.round;

  switch (game.difficulty) {
    case "easy":
      return arbitraryCell(round.board, random);
    case "medium":
      return (
        winningCell(round, computerSide) ??
        winningCell(round, personSide) ??
        arbitraryCell(round.board, random)
      );
    default:
      // Hard: the search that follows the whole Round through to its end.
      return perfectCell(round, computerSide);
  }
}

/**
 * The Cell that completes a Winning line for `side` on its next Mark, or null when `side`
 * has no such Cell.
 *
 * The Round is asked as if `side` were the one to move, because the Win the Computer blocks
 * is the one the person would complete on their own turn rather than on the Computer's.
 */
function winningCell(round: Round, side: Side): number | null {
  const sideToMove: Round = round.activeSide === side ? round : { ...round, activeSide: side };

  const cell = emptyCells(round.board).find((cellIndex) => {
    const outcome = placeRoundMark(sideToMove, cellIndex).outcome;
    return outcome.status === "win" && outcome.side === side;
  });

  return cell ?? null;
}

/**
 * A Cell picked by the random source alone, without looking at the Board beyond which Cells
 * are empty. The drawn Cell always exists, however the source behaves: a value at or above 1
 * or below 0 still lands on the Board.
 */
function arbitraryCell(board: Board, random: Random): number {
  const cells = emptyCells(board);

  const drawn = Math.floor(random() * cells.length);
  const cellIndex = Math.min(cells.length - 1, Math.max(0, drawn));

  return cells[cellIndex];
}

/** The Cell perfect play chooses from the Round. */
function perfectCell(round: Round, computerSide: Side): number | null {
  let bestCell: number | null = null;
  let bestScore = -Infinity;

  for (const cellIndex of emptyCells(round.board)) {
    const score = scoreRound(placeRoundMark(round, cellIndex), computerSide, 1, false);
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
  round: Round,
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
        scoreRound(placeRoundMark(round, cellIndex), computerSide, depth + 1, !computerToMove),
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
