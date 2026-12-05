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
