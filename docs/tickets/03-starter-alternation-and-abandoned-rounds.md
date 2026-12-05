# 03: Starter alternation and Abandoned Rounds

**What to build:** Rocket starts the very first Round, and the Starter alternates after every completed Round. The UI tells the players which Side starts. Pressing New Game in the middle of a Round is an Abandoned Round: it counts for nothing and does not change the Starter.

**Blocked by:** 02

**Status:** ready-for-agent

- [x] Rocket is the Starter of the first Round
- [x] The Starter alternates after a Win and after a Draw
- [x] An Abandoned Round does not alter the Scoreboard or the Starter
- [x] The UI states which Side starts the current Round
- [x] The Starter state is tracked separately per Mode and persisted with the same tolerance for bad data as the Scoreboard
- [x] Tests cover alternation after Win and Draw, no alternation after an Abandoned Round, and per-Mode independence

## Comments

**Implementation report (ticket 03).**

Files created:
- `lib/engine/starter.test.ts` — 12 cases: Rocket opening the very first Round in both Modes, the flip after a Rocket Win, after an Asteroid Win it opened itself, after a Draw, the flip back after a second completed Round, no second flip when a Mark after the end is rejected, an Abandoned Round leaving the Scoreboard and the Starter alone, per-Mode independence of the flip, and a serialise/parse round-trip of both Starters

Files changed:
- `lib/engine/types.ts` — added `Starters = Readonly<Record<Mode, Side>>` and `starters` on `Game`; the Round types are untouched
- `lib/engine/game.ts` — `newRound(starter = "rocket")`, `FIRST_STARTERS`, Starter-aware `createGame()`, `newGame(game)` and `placeMark(game, cellIndex)` (via `flipStarter`/`withStarter`), `resetScores` carrying `starters` through, one shared `otherSide()` replacing the inline Side flip
- `lib/engine/persistence.ts` — read the Starters with the same tolerance as the Scoreboard; a Round that cannot be read falls back to a fresh Round opened by the stored Starter of the Mode being played
- `lib/engine/index.ts` — the barrel exports the `Starters` type
- `lib/engine/scoreboard.test.ts` — the New Game case now expects the new Round to open with the flipped Starter, and asserts `starters` survive New Game and Reset scores; the successive-Rounds case plays its second Win from second position, since the first completed Round handed the first Mark to Asteroid
- `lib/engine/persistence.test.ts` — four more unusable inputs in the bad-data table, plus cases for the Starter round-trip, per-Mode fallback, and the fallback Round opening with the stored Starter
- `app/page.tsx` — the status line states which Side starts the Round; New Game is an explicit updater so the turn indicator follows the flipped Starter

Public engine API, for later tickets to build on:

```ts
export type Mode = "two-player" | "vs-computer";
export const DEFAULT_MODE: Mode;                       // "two-player"
export type Starters = Readonly<Record<Mode, Side>>;
export interface Game {
  readonly round: GameState;
  readonly scoreboards: Scoreboards;
  readonly starters: Starters;
}
export function newRound(starter?: Side): GameState;                   // Round level, Rocket when omitted
export function createGame(): Game;                                    // Rocket is both Modes' Starter
export function newGame(): GameState;                                  // Round level, unchanged
export function newGame(game: Game): Game;                             // Board cleared; Scoreboard and Starters untouched; opens with the Mode's Starter
export function placeMark(state: GameState, cellIndex: number): GameState;  // Round level, unchanged
export function placeMark(game: Game, cellIndex: number): Game;        // tallies and flips the Mode's Starter on completion
export function resetScores(game: Game, mode: Mode): Game;             // Starters untouched
export function serializeGame(game: Game): string;
export function parseGame(text: unknown): Game;
```

Verified: `npx tsc --noEmit` clean, `npx eslint app components lib` clean, `npx vitest run` 72/72 passing (ticket 01's 25 Round cases still pass unmodified).

Notes for the next tickets:
- `Game` still carries no `Mode`: as briefed for this ticket, the tally and the Starter flip both use `DEFAULT_MODE`, in one line each. Ticket 06 replaces those two lines with the Game's own Mode; nothing else in the Starter bookkeeping is Mode-specific.
- The flip happens in the same transition as the Mark that completes the Round, and a rejected Mark returns the Game unchanged by identity, so a completed Round is tallied and flipped once only.
- A Mode switch (ticket 06) must only start a new Round: it must leave `starters` alone, which is what `newGame(game)` already does.
- No `switchMode` was added. Because the Game has no Mode yet, the per-Mode cases in the tests reach the other Mode's Starter through `parseGame({ starters })`, the public seam that stores it.
- `app/page.tsx` shows the Starter as a tenseless `Starter: Rocket` label next to the turn indicator, so it reads correctly both mid-Round and just after a completed Round, when it already names the next Round's Starter. Ticket 05 owns the voice of both fragments.
- "Restored after a reload" is still covered at the engine seam (`saveGame` → `loadGame` round-trip) plus the new Starter parsing cases; a real reload still wants a manual pass in a browser, since no dev server is run here.
