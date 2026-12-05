# 06: vs Computer Mode with perfect play

**What to build:** A person can switch between Two Player and vs Computer Mode, choose a Side, and play against a Computer that plays perfectly. Each Mode keeps its own Scoreboard and its own Starter tracking.

**Blocked by:** 02, 03

**Status:** ready-for-agent

- [x] A Mode switch is available, and the default Mode is Two Player
- [x] Switching Mode discards the Round in progress and starts a new Round
- [x] A confirmation is shown before a Mode switch only when at least one Mark is on the Board
- [x] In vs Computer Mode the person chooses a Side and the Computer takes the other
- [x] The Computer waits about 500 ms before moving, and the Board ignores the person's input during that time
- [x] The Computer never loses, verified across all of the opponent's possible replies from the starting position
- [x] Each Mode has its own Scoreboard and its own Starter alternation, and switching Modes disturbs neither
- [x] The Starter alternates in vs Computer Mode too, including when the Computer starts
- [x] Tests cover Mode switching, confirmation need, per-Mode independence, and the Computer never losing

## Comments

**Implementation report (ticket 06).**

Files created:
- `lib/engine/computer.ts` — `isComputerTurn(game)` and `computerMove(game)`: a full search of every continuation of the Round, reusing the engine's own `placeMark` for the rules, scored from the Computer's point of view with the Marks played subtracted so a Win beats a Draw and a quick Win beats a slow one. Ties go to the lowest Cell index, so there is no randomness and the same Board always yields the same Cell
- `lib/engine/mode.test.ts` — 17 cases: the default Mode and Side, `switchMode` starting a new Round and disturbing neither Scoreboard nor Starter, the same-Mode no-op, tallies and Starter flips following the Game's own Mode, per-Mode independence across two switches, `needsModeConfirmation` true and false, `chooseSide`, and the Starter alternating in vs Computer Mode including when the Computer opens
- `lib/engine/computer.test.ts` — 10 cases: the Side the Computer takes, a legal Cell on its turn, determinism, no move in Two Player Mode or after the Round ends, taking a Win, blocking a loss, `isComputerTurn`, and the Computer never losing across every reply of the person from the empty Board to the full Board, for both the person opening and the Computer opening
- `components/ModeSelector.tsx` — the Mode switch, plus the person's Side choice and the Computer's Side as a hint, both as radio groups in a fieldset

Files changed:
- `lib/engine/types.ts` — `Game` carries `mode` and `playerSide`; added `DEFAULT_PLAYER_SIDE` (Rocket)
- `lib/engine/game.ts` — `createGame` sets both; `switchMode`, `needsModeConfirmation` and `chooseSide` added; `newGame`, `placeMark`, `resetScores` and `chooseSide` spread the Game so nothing they do not touch changes; `tally` and `flipStarter` now take the Game's own Mode instead of `DEFAULT_MODE`; `otherSide` is exported, since the Computer taking "the other Side" is a rule the interface names
- `lib/engine/persistence.ts` — reads `mode` and `playerSide` with the same tolerance as the rest, falling back to Two Player and Rocket; a Round that cannot be read falls back to a fresh one opened by the stored Starter of the Game's own Mode
- `lib/engine/index.ts` — exports `computerMove`, `isComputerTurn`, `switchMode`, `chooseSide`, `needsModeConfirmation`, `otherSide` and `DEFAULT_PLAYER_SIDE`
- `app/page.tsx` — the Mode switch with the confirmation, the Side choice, the Computer's turn after 500 ms with the Board locked throughout, and a guard that refuses a Mark while it is the Computer's turn even if a click reaches the handler
- `lib/engine/persistence.test.ts` — `mode` is no longer an unknown stored field, so the "ignores stored fields it does not know" case uses `starship`; added the Mode and Side round-trip, the bad-Mode/bad-Side fallback, and the fallback Round opening with the Game's own Mode's Starter

Public engine API, for later tickets to build on:

```ts
export type Mode = "two-player" | "vs-computer";
export const DEFAULT_MODE: Mode;                 // "two-player"
export const DEFAULT_PLAYER_SIDE: Side;          // "rocket"
export interface Game {
  readonly round: GameState;
  readonly mode: Mode;                           // the Mode being played
  readonly playerSide: Side;                     // the person's Side; the Computer takes the other
  readonly scoreboards: Scoreboards;
  readonly starters: Starters;
}
export function createGame(): Game;                                   // Two Player, Rocket, clean everything
export function switchMode(game: Game, mode: Mode): Game;             // new Round in the new Mode; same Mode returns the same Game
export function needsModeConfirmation(game: Game, mode: Mode): boolean;  // other Mode and at least one Mark
export function chooseSide(game: Game, side: Side): Game;             // new Round; same Side returns the same Game
export function newGame(): GameState;
export function newGame(game: Game): Game;                            // opens with starters[game.mode]
export function placeMark(state: GameState, cellIndex: number): GameState;
export function placeMark(game: Game, cellIndex: number): Game;       // tallies and flips in game.mode
export function resetScores(game: Game, mode: Mode): Game;
export function otherSide(side: Side): Side;                          // the Side the Computer takes
export function isComputerTurn(game: Game): boolean;                  // vs Computer, in progress, Computer's Side to move
export function computerMove(game: Game): number | null;              // Cell to play, or null when not its turn
export function serializeGame(game: Game): string;
export function parseGame(text: unknown): Game;
```

Computer timing and locking in `app/page.tsx`: `isComputerTurn(game)` drives both, so they cannot disagree. While it is true the effect arms a single 500 ms `setTimeout` whose updater reads the latest Game, and `Board` receives `locked`; the timer is cleared if the Game changes or the page unmounts, and `handlePlaceMark` refuses a Mark while it is the Computer's turn, so no Mark can land out of turn.

Verified: `npx tsc --noEmit` clean, `npx eslint app/page.tsx components/ModeSelector.tsx lib/engine` clean, `npx vitest run` 110/110 passing in 8 files (27 new engine cases; the earlier 72 plus ticket 05's 8 `result-message` cases, which landed concurrently). The never-loses case was checked by temporarily replacing the search with "first empty Cell", which made it fail on the person winning, so the proof bites.

Notes for the next tickets:
- `chooseSide` treats the Round in progress as an Abandoned Round, exactly like `switchMode`, since the Computer would otherwise inherit the person's turn. There is no confirmation prompt for it; the ticket asks for one only on a Mode switch.
- `switchMode` and `chooseSide` return the Game unchanged when nothing would change, so a no-op never destroys a Round by identity.
- Ticket 07 only needs a `difficulty` field on `Game` (both operations spread the Game) and a `computerMove` that takes injected randomness for Easy and Medium; `isComputerTurn` and the 500 ms/lock wiring in `page.tsx` stay as they are.
- `components/ModeSelector.tsx` ships class names but no CSS, since `app/globals.css` is owned elsewhere. On screens at least 64rem wide the page grid places the Board, the Scoreboard and New Game explicitly, so the unstyled selector auto-places below them; a rule for `.mode-selector` in the stylesheet is still needed (ticket 04/10 territory).
- Still unwired, and out of scope here: the person has no visible "Computer is thinking" message beyond the Board's lock and the turn line, and no Difficulty selector (ticket 07).
