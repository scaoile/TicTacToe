import { isCellIndex, newRound } from "./game";
import {
  CELL_COUNT,
  type Board,
  type Cell,
  type Game,
  type GameState,
  type Outcome,
  type Scoreboards,
  type Scores,
  type Side,
  type WinningLine,
} from "./types";

/** Writes a Game as the text that `parseGame` reads back. */
export function serializeGame(game: Game): string {
  return JSON.stringify(game);
}

/**
 * Restores a Game from stored text.
 *
 * Data that is corrupted, partial, wrongly typed or missing falls back to clean defaults.
 * It never throws.
 */
export function parseGame(text: unknown): Game {
  const stored = asStoredGame(text);

  return {
    round: readRound(stored.round),
    scoreboards: readScoreboards(stored.scoreboards),
  };
}

/** The stored Game as an object, or an empty object for anything that is not one. */
function asStoredGame(text: unknown): Record<string, unknown> {
  if (typeof text !== "string") return asRecord(text);

  try {
    return asRecord(JSON.parse(text));
  } catch {
    return {};
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/** The stored Round, or a fresh Round when the stored one is not usable. */
function readRound(value: unknown): GameState {
  const round = asRecord(value);
  const board = readBoard(round.board);
  const activeSide = readSide(round.activeSide);
  if (board === null || activeSide === null) return newRound();

  const outcome = readOutcome(round.outcome, board);
  return outcome === null ? newRound() : { board, activeSide, outcome };
}

/** The nine stored Cells, or null when they are not nine Cells holding valid Marks. */
function readBoard(value: unknown): Board | null {
  if (!Array.isArray(value) || value.length !== CELL_COUNT) return null;

  const board: Cell[] = [];
  for (const cell of value) {
    if (cell === null) {
      board.push(null);
      continue;
    }

    const side = readSide(cell);
    if (side === null) return null;
    board.push(side);
  }

  return board;
}

/** The stored Side, or null when the value is not a Side. */
function readSide(value: unknown): Side | null {
  return value === "rocket" || value === "asteroid" ? value : null;
}

/** The stored outcome, or null when it does not fit the Board it was stored with. */
function readOutcome(value: unknown, board: Board): Outcome | null {
  const outcome = asRecord(value);

  switch (outcome.status) {
    case "in-progress":
      return { status: "in-progress" };
    case "draw":
      return { status: "draw" };
    case "win": {
      const side = readSide(outcome.side);
      const line = readLine(outcome.line);
      if (side === null || line === null) return null;
      // A Win is only believed when the Winning line on the Board backs it.
      if (!line.every((cell) => board[cell] === side)) return null;

      return { status: "win", side, line };
    }
    default:
      return null;
  }
}

/** The three stored Cells of a Winning line, or null when they are not three Cell indices. */
function readLine(value: unknown): WinningLine | null {
  if (!Array.isArray(value) || value.length !== 3) return null;

  const [first, second, third] = value as unknown[];
  if (!isCellIndex(first) || !isCellIndex(second) || !isCellIndex(third)) return null;

  return [first, second, third];
}

/** The stored Scoreboards, with a clean Scoreboard for each Mode that is missing. */
function readScoreboards(value: unknown): Scoreboards {
  const scoreboards = asRecord(value);

  return {
    "two-player": readScores(scoreboards["two-player"]),
    "vs-computer": readScores(scoreboards["vs-computer"]),
  };
}

/** One Mode's stored Scoreboard, with zero for every tally that is missing or wrong. */
function readScores(value: unknown): Scores {
  const scores = asRecord(value);

  return {
    rocket: readCount(scores.rocket),
    asteroid: readCount(scores.asteroid),
    draws: readCount(scores.draws),
  };
}

/** A stored tally: a whole, non-negative number, or zero for anything else. */
function readCount(value: unknown): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0;
}
