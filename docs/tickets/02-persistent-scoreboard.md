# 02: Persistent Scoreboard

**What to build:** A Scoreboard that tallies Wins per Side and Draws after each completed Round, survives page reloads, and can be cleared with its own "Reset scores" button. It is keyed per Mode from the start, even though only Two Player Mode exists at this point.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] A completed Round adds one Win to the winning Side or one to the Draw count
- [x] New Game leaves the Scoreboard untouched
- [x] The Scoreboard is restored after a reload
- [x] "Reset scores" clears only the current Mode's Scoreboard and does not touch the Board
- [x] Corrupted, partial or missing saved data falls back to a clean zeroed Scoreboard without throwing
- [x] A failure to read or write browser storage never breaks the game
- [x] Tests cover tallying, per-Mode separation, reset, serialisation round-trip, and tolerant parsing of bad data

## Comments

**Implementation report (ticket 02).**

Files created:
- `lib/engine/persistence.ts` — `serializeGame()`, `parseGame()`, tolerant readers for every stored field
- `lib/engine/scoreboard.test.ts` — 12 cases: tallying per Side and for a Draw, one tally per completed Round, Wins adding up across Rounds, New Game, Abandoned Round, per-Mode separation, reset
- `lib/engine/persistence.test.ts` — 12 cases: round-trip in progress and completed, a table of 24 unusable inputs, partial data, wrongly typed tallies, a Win not backed by its Board
- `lib/storage.ts` — the browser storage adapter
- `lib/storage.test.ts` — 7 cases, including a fake storage and a stub that throws on both calls
- `components/Scoreboard.tsx`

Files changed:
- `lib/engine/types.ts` — added `Mode`, `DEFAULT_MODE`, `Scores`, `Scoreboards`, `Game`; the Round types are untouched
- `lib/engine/game.ts` — added `createGame()`, the Game-level `newGame(game)` and `placeMark(game, cellIndex)`, `resetScores()` and the tally; the Round-level functions keep their bodies, with `isCellIndex` widened to a type predicate for reuse by the parser
- `lib/engine/index.ts` — the barrel now exports the Game-level operations and the new types
- `app/page.tsx` — holds a `Game`, restores it from storage on mount, saves it on change, renders the Scoreboard beside the Board

Public engine API, for later tickets to build on:

```ts
export type Mode = "two-player" | "vs-computer";
export const DEFAULT_MODE: Mode;                   // "two-player"
export interface Scores {
  readonly rocket: number;
  readonly asteroid: number;
  readonly draws: number;
}
export type Scoreboards = Readonly<Record<Mode, Scores>>;
export interface Game {
  readonly round: GameState;
  readonly scoreboards: Scoreboards;
}
export function createGame(): Game;
export function newGame(): GameState;                                  // Round level, unchanged
export function newGame(game: Game): Game;                             // New Game: Board cleared, Scoreboard untouched
export function placeMark(state: GameState, cellIndex: number): GameState;  // Round level, unchanged
export function placeMark(game: Game, cellIndex: number): Game;        // tallies on completion
export function resetScores(game: Game, mode: Mode): Game;
export function serializeGame(game: Game): string;
export function parseGame(text: unknown): Game;
```

Storage adapter in `lib/storage.ts`, exported next to the engine barrel:

```ts
export type StorageLike = Pick<Storage, "getItem" | "setItem">;
export const STORAGE_KEY: string;                                        // "rocket-vs-asteroid.game"
export function browserStorage(): StorageLike | null;                    // null on the server, or when blocked
export function loadGame(storage: StorageLike | null | undefined): Game; // never throws
export function saveGame(storage: StorageLike | null | undefined, game: Game): void; // never throws
```

Verified: `npx tsc --noEmit` clean, `npx eslint app components lib` clean, `npx vitest run` 56/56 passing (ticket 01's 25 Round cases still pass unmodified).

Notes for the next tickets:
- The tally happens in the same transition as the Mark that completes the Round. A rejected Mark returns the Game unchanged by identity, so a completed Round can never be tallied twice.
- `Game` carries no `Mode` yet, as briefed. `placeMark(game, cellIndex)` therefore tallies in `DEFAULT_MODE`; ticket 06 replaces that one line with the Game's own Mode. `resetScores` is already per Mode.
- `serializeGame` writes the whole Game, Round included, and `parseGame` believes a stored Win only when the Winning line on the stored Board backs it. A stored Round that is not usable falls back to `newRound()`, and each Mode's Scoreboard falls back independently, so partial data keeps whatever is still sound.
- `newGame()` without a Game stays the Round-level operation; the initial state is `createGame()`.
- `game.test.ts` was not modified: both levels share the names `newGame` and `placeMark` as overloads, so ticket 01's tests still import them from the barrel unchanged.
- `app/page.tsx` restores in a mount effect and only saves once that restore has happened, so clean defaults never overwrite saved data. The one restore `setState` carries a scoped `react-hooks/set-state-in-effect` disable, since local storage is exactly the external system an effect is for.
- `app/page.tsx` passes `activeSide` to `Board`: the active Side, or the winning Side once the Round is decided, so ticket 04's accent follows play. This also clears a pre-existing `tsc` error, where `page.tsx` passed a prop `Board` did not declare.
- `components/Scoreboard.tsx` carries `scoreboard`, `scoreboard__side`, `scoreboard__name`, `scoreboard__score`, `scoreboard__draws` and `scoreboard__reset`, plus `data-mode` on the root and `data-side` on each Side, for ticket 04's styling.
- "Restored after a reload" is covered at the engine seam by the `saveGame` → `loadGame` round-trip, which is the same code path the page uses; a real reload still wants a manual pass in a browser, since no dev server is run here.
