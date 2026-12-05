/** One of the two opposing factions in a Round: Rocket or Asteroid. */
export type Side = "rocket" | "asteroid";

/** The number of Cells on the Board. */
export const CELL_COUNT = 9;

/** The Mark of the Side that claimed a Cell, or null while the Cell is empty. */
export type Cell = Side | null;

/** The nine Cells of the Board, in reading order from the top-left Cell. */
export type Board = readonly Cell[];

/** The three Cells of a row, column or diagonal held by the Side that won a Round. */
export type WinningLine = readonly [number, number, number];

/** The outcome of a Round: still in progress, a Win with its Winning line, or a Draw. */
export type Outcome =
  | { readonly status: "in-progress" }
  | { readonly status: "win"; readonly side: Side; readonly line: WinningLine }
  | { readonly status: "draw" };

/** The state of one Round: the nine Cells, the active Side and the outcome. */
export interface GameState {
  /** The nine Cells, each empty or holding exactly one Mark. */
  readonly board: Board;
  /**
   * The Side that places the next Mark. It alternates after every accepted Mark,
   * including the one that ends the Round.
   */
  readonly activeSide: Side;
  readonly outcome: Outcome;
}

/** Whether a Game is played between two people or between a person and the Computer. */
export type Mode = "two-player" | "vs-computer";

/** The default Mode: the first Game is played between two people. */
export const DEFAULT_MODE: Mode = "two-player";

/** The Side the person plays by default in vs Computer Mode; the Computer takes the other. */
export const DEFAULT_PLAYER_SIDE: Side = "rocket";

/**
 * How strongly the Computer plays: Easy, Medium or Hard. It applies only in vs Computer Mode,
 * and it is remembered in the other Mode all the same, so that a Mode switch keeps it.
 */
export type Difficulty = "easy" | "medium" | "hard";

/** The default Difficulty: the Computer takes a Win, blocks a loss and otherwise guesses. */
export const DEFAULT_DIFFICULTY: Difficulty = "medium";

/** One Mode's Scoreboard: the Wins of each Side and the number of Draws. */
export interface Scores {
  readonly rocket: number;
  readonly asteroid: number;
  readonly draws: number;
}

/** Each Mode's Scoreboard, kept independently of the other Mode. */
export type Scoreboards = Readonly<Record<Mode, Scores>>;

/**
 * The Starter of each Mode: the Side that places the first Mark in that Mode's next Round.
 * Each Mode's Starter is kept independently of the other Mode.
 */
export type Starters = Readonly<Record<Mode, Side>>;

/**
 * A Game: the Round being played, wrapped around the Mode it is played in, the Side the
 * person plays there, how strongly the Computer plays, the Scoreboards it tallies into and
 * the Starter of each Mode.
 */
export interface Game {
  readonly round: GameState;
  /** Whether this Game's Rounds are played between two people or against the Computer. */
  readonly mode: Mode;
  /**
   * The Side the person plays. In vs Computer Mode the Computer takes the other Side; in
   * Two Player Mode it is remembered all the same, so that a Mode switch keeps it.
   */
  readonly playerSide: Side;
  /**
   * How strongly the Computer plays. It applies only in vs Computer Mode and it is remembered
   * in Two Player Mode too, so that a Mode switch keeps it. It never splits a Scoreboard.
   */
  readonly difficulty: Difficulty;
  readonly scoreboards: Scoreboards;
  readonly starters: Starters;
}
