# 01: Playable tracer bullet

**What to build:** A new Next.js project in which two people can take turns placing Marks on a 3×3 Board, see a Win (with the Winning line highlighted) or a Draw announced, and press New Game to start over. The Board is plain and unstyled; the point is a complete, deployable path through the engine, the UI and the tests. The game engine owns all the rules and is the single test seam described in the spec.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] The project is set up with Next.js (App Router), TypeScript and Tailwind CSS, with no UI component libraries, and is deployable to Vercel with zero configuration
- [x] The Rocket and Asteroid Sides alternate turns automatically, and the active Side is always shown
- [x] Placing a Mark in an occupied Cell, or any Cell after the Round has ended, is rejected
- [x] All eight Winning lines are detected for both Sides, and the three Cells of the Winning line are highlighted
- [x] A Draw is announced when all nine Cells are full with no Winning line
- [x] A ninth Mark that completes a line is a Win, not a Draw
- [x] New Game clears the Board and starts a fresh Round
- [x] The engine is framework-independent and exposes state-transition operations; any randomness is supplied from outside
- [x] Unit tests drive the engine only through its public interface and cover every Winning line, Draw, Win-over-Draw, and rejected moves

## Comments

**Implementation report (ticket 01).**

Files created:
- `lib/engine/types.ts` — `Side`, `Cell`, `Board`, `WinningLine`, `Outcome`, `GameState`, `CELL_COUNT`
- `lib/engine/game.ts` — `newGame()`, `placeMark()`, internal Win detection
- `lib/engine/index.ts` — the module's public barrel
- `lib/engine/game.test.ts` — 25 Vitest cases at the single seam
- `components/Marks.tsx`, `components/Board.tsx`

Files changed: `app/page.tsx` (default markup replaced with the client-component wiring), `app/layout.tsx` (metadata only), `app/globals.css` (one rule for the Winning line).

Files deleted: `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`; `public/` is now empty.

Public engine API, for later tickets to build on:

```ts
export type Side = "rocket" | "asteroid";
export const CELL_COUNT = 9;                       // 9
export type Cell = Side | null;
export type Board = readonly Cell[];               // nine Cells, reading order from the top-left
export type WinningLine = readonly [number, number, number];
export type Outcome =
  | { readonly status: "in-progress" }
  | { readonly status: "win"; readonly side: Side; readonly line: WinningLine }
  | { readonly status: "draw" };
export interface GameState {
  readonly board: Board;
  readonly activeSide: Side;   // flips after every accepted Mark, including the one that ends the Round
  readonly outcome: Outcome;
}
export function newGame(): GameState;
export function placeMark(state: GameState, cellIndex: number): GameState; // rejected moves return the same state unchanged
```

Notes for the next tickets:
- `GameState` is the state of one Round only. Scoreboard, Starter, Mode, Side, Difficulty and Player names do not belong in it; ticket 02/03 should wrap it in a wider state rather than widen it.
- Rejection is silent: `placeMark` returns the state unchanged for an occupied Cell, a Cell index outside 0–8, and any Cell once the Round has ended.
- The engine contains no randomness and no clock, so ticket 07 can inject its random source as a parameter.
- `Board` takes `board`, `winningLine | null` and `onPlaceMark(cellIndex)`; it is presentational and holds no state, so the UI stays thin. Each Cell is a `<button>` carrying `data-cell={cellIndex}` and `data-winning` on the Winning line, which is what the styling ticket should hook onto. Ticket 04 also owns the real Mark illustration (today `Mark` renders "R"/"A") and the fonts; ticket 09 owns keyboard navigation, accessible labels and the live region.
- Verified: `npx tsc --noEmit` clean, `npx eslint app components lib` clean, `npx vitest run` 25/25 passing.
