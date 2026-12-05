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
  type Starters,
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

/** The Starters a new Game begins with: Rocket opens the first Round in either Mode. */
const FIRST_STARTERS: Starters = { "two-player": "rocket", "vs-computer": "rocket" };

/**
 * Starts a fresh Round: an empty Board, no Marks placed and `starter` as the active Side.
 *
 * Rocket is the Starter when none is given, so the very first Round opens with Rocket.
 */
export function newRound(starter: Side = "rocket"): GameState {
  return {
    board: EMPTY_BOARD,
    activeSide: starter,
    outcome: { status: "in-progress" },
  };
}

/**
 * Starts a Game: a fresh Round, a clean Scoreboard for each Mode and Rocket as the Starter
 * of each Mode.
 */
export function createGame(): Game {
  return {
    round: newRound(FIRST_STARTERS[DEFAULT_MODE]),
    scoreboards: zeroScoreboards(),
    starters: FIRST_STARTERS,
  };
}

/**
 * Starts a fresh Round.
 *
 * Called with a Game, it is the New Game action: the Board is cleared and neither the
 * Scoreboard nor the Starters are touched. The fresh Round is opened by the Mode's Starter,
 * so abandoning a Round this way leaves the first Mark where it was.
 */
export function newGame(): GameState;
export function newGame(game: Game): Game;
export function newGame(game?: Game): GameState | Game {
  if (game === undefined) return newRound();

  return {
    round: newRound(game.starters[DEFAULT_MODE]),
    scoreboards: game.scoreboards,
    starters: game.starters,
  };
}

/**
 * Places the active Side's Mark in a Cell of the Round.
 *
 * A Mark in an occupied Cell, in a Cell that does not exist, or in any Cell once the
 * Round has ended is rejected: the state is returned unchanged.
 */
export function placeMark(state: GameState, cellIndex: number): GameState;
/**
 * Places a Mark in the Round of a Game, tallying the Scoreboard and flipping the Mode's
 * Starter when the Mark completes the Round.
 */
export function placeMark(game: Game, cellIndex: number): Game;
export function placeMark(target: GameState | Game, cellIndex: number): GameState | Game {
  if (!isGame(target)) return placeRoundMark(target, cellIndex);

  const round = placeRoundMark(target.round, cellIndex);
  // A rejected Mark leaves the Round as it was, so a completed Round is tallied and its
  // Starter flipped once only.
  if (round === target.round) return target;

  return {
    round,
    scoreboards: tally(target.scoreboards, round.outcome),
    starters: flipStarter(target.starters, round.outcome),
  };
}

/**
 * Clears one Mode's Scoreboard, leaving the Round, the Starters and the other Mode's
 * Scoreboard alone.
 */
export function resetScores(game: Game, mode: Mode): Game {
  return {
    round: game.round,
    scoreboards: withScores(game.scoreboards, mode, ZERO_SCORES),
    starters: game.starters,
  };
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
    activeSide: otherSide(side),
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

/**
 * The Starters after a Round: the played Mode's Starter flips once the Round is completed,
 * so that the Side that went second opens the next Round. A Round still in progress, which
 * is what an Abandoned Round leaves behind, changes no Starter.
 *
 * Ticket 06 makes the Mode part of the Game; until then, as with the tally, only the
 * default Mode's Starter moves.
 */
function flipStarter(starters: Starters, outcome: Outcome): Starters {
  if (outcome.status === "in-progress") return starters;

  return withStarter(starters, DEFAULT_MODE, otherSide(starters[DEFAULT_MODE]));
}

/** The Starters with one Mode's Starter replaced. */
function withStarter(starters: Starters, mode: Mode, starter: Side): Starters {
  return mode === "two-player"
    ? { ...starters, "two-player": starter }
    : { ...starters, "vs-computer": starter };
}

/** The Side that is not the one given. */
function otherSide(side: Side): Side {
  return side === "rocket" ? "asteroid" : "rocket";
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
