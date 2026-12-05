import {
  CELL_COUNT,
  DEFAULT_MODE,
  type Board,
  type Game,
  type GameState,
  type Mode,
  type Outcome,
  type Scoreboards,
  type Scores,
  type Side,
  type WinningLine,
} from "./types";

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

/** A Scoreboard with no Wins for either Side and no Draws. */
const ZERO_SCORES: Scores = { rocket: 0, asteroid: 0, draws: 0 };

/** Starts a fresh Round: an empty Board, no Marks placed and Rocket as the active Side. */
export function newRound(): GameState {
  return {
    board: EMPTY_BOARD,
    activeSide: "rocket",
    outcome: { status: "in-progress" },
  };
}

/** Starts a Game: a fresh Round and a clean Scoreboard for each Mode. */
export function createGame(): Game {
  return { round: newRound(), scoreboards: zeroScoreboards() };
}

/**
 * Starts a fresh Round.
 *
 * Called with a Game, it is the New Game action: the Board is cleared and the Scoreboard
 * is left untouched.
 */
export function newGame(): GameState;
export function newGame(game: Game): Game;
export function newGame(game?: Game): GameState | Game {
  const round = newRound();
  return game === undefined ? round : { round, scoreboards: game.scoreboards };
}

/**
 * Places the active Side's Mark in a Cell of the Round.
 *
 * A Mark in an occupied Cell, in a Cell that does not exist, or in any Cell once the
 * Round has ended is rejected: the state is returned unchanged.
 */
export function placeMark(state: GameState, cellIndex: number): GameState;
/** Places a Mark in the Round of a Game, tallying the Scoreboard when it completes it. */
export function placeMark(game: Game, cellIndex: number): Game;
export function placeMark(target: GameState | Game, cellIndex: number): GameState | Game {
  if (!isGame(target)) return placeRoundMark(target, cellIndex);

  const round = placeRoundMark(target.round, cellIndex);
  // A rejected Mark leaves the Round as it was, so a completed Round is tallied once only.
  if (round === target.round) return target;

  return { round, scoreboards: tally(target.scoreboards, round.outcome) };
}

/** Clears one Mode's Scoreboard, leaving the Round and the other Mode's Scoreboard alone. */
export function resetScores(game: Game, mode: Mode): Game {
  return { round: game.round, scoreboards: withScores(game.scoreboards, mode, ZERO_SCORES) };
}

/** Whether the value is the index of one of the Cells on the Board. */
export function isCellIndex(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < CELL_COUNT;
}

/** Places a Mark in the Round, without any Scoreboard. */
function placeRoundMark(state: GameState, cellIndex: number): GameState {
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

/**
 * Adds a completed Round to the Scoreboard of the Mode being played: one Win for the
 * winning Side, or one Draw. A Round still in progress adds nothing.
 *
 * Ticket 06 makes the Mode part of the Game; until then every Round is tallied in the
 * default Mode.
 */
function tally(scoreboards: Scoreboards, outcome: Outcome): Scoreboards {
  const scores = scoreboards[DEFAULT_MODE];

  switch (outcome.status) {
    case "win": {
      const won: Scores =
        outcome.side === "rocket"
          ? { ...scores, rocket: scores.rocket + 1 }
          : { ...scores, asteroid: scores.asteroid + 1 };
      return withScores(scoreboards, DEFAULT_MODE, won);
    }
    case "draw":
      return withScores(scoreboards, DEFAULT_MODE, { ...scores, draws: scores.draws + 1 });
    default:
      return scoreboards;
  }
}

/** The Scoreboards with one Mode's Scoreboard replaced. */
function withScores(scoreboards: Scoreboards, mode: Mode, scores: Scores): Scoreboards {
  return mode === "two-player"
    ? { ...scoreboards, "two-player": scores }
    : { ...scoreboards, "vs-computer": scores };
}

/** Clean Scoreboards, one per Mode. */
function zeroScoreboards(): Scoreboards {
  return { "two-player": ZERO_SCORES, "vs-computer": ZERO_SCORES };
}

function isGame(target: GameState | Game): target is Game {
  return "round" in target;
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
