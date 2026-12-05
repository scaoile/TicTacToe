# 07: Difficulty levels

**What to build:** In vs Computer Mode the person can pick Easy, Medium or Hard, so beginners can win and experts have a real challenge.

**Blocked by:** 06

**Status:** ready-for-agent

- [x] A Difficulty selector with Easy, Medium and Hard is shown in vs Computer Mode only
- [x] Easy mostly plays random legal moves
- [x] Medium always takes an available winning move and always blocks an immediate loss, and otherwise plays randomly
- [x] Hard plays perfectly, as in ticket 06
- [x] The chosen Difficulty persists across reloads
- [x] The Scoreboard remains a single tally per Mode regardless of Difficulty
- [x] Tests, using injected randomness, cover that Easy always makes a legal move and that Medium always takes a win and always blocks

## Comments

**Implementation report (ticket 07).**

Files created:

- `lib/engine/difficulty.test.ts` — 19 cases: the default Difficulty; Easy always placing its Mark in an empty Cell across 103 injected values (0 to 1 in hundredths, plus -0.5 and 2.5) in three positions, proving the Cell comes from the source and that Easy overlooks a Win the source does not point at; Medium taking a Win down a row and down a diagonal without reading the source, blocking the person's Win instead of taking the first empty Cell, taking its own Win when the person threatens one at the same time, and playing anywhere it likes when nothing is forced; Hard never reading the source at all; no move in Two Player Mode or after the Round ended, at every Difficulty; `chooseDifficulty` leaving the Round, both Scoreboards and both Starters untouched, being a no-op for the Difficulty already chosen, surviving New Game and a Mode switch, and two Wins at different Difficulties tallying once into one Mode's Scoreboard; and the stored Difficulty round-tripping for all three values and falling back to Medium for eight kinds of unusable data
- `components/DifficultySelector.tsx` — Easy, Medium and Hard as a fieldset of radio buttons with `difficulty-selector`, `difficulty-selector__group`, `difficulty-selector__legend`, `difficulty-selector__option` and `difficulty-selector__hint`, matching `ModeSelector`

Files changed:

- `lib/engine/types.ts` — added `Difficulty` (`"easy" | "medium" | "hard"`), `DEFAULT_DIFFICULTY` (Medium) and `difficulty` on `Game`, documented as applying only in vs Computer Mode, remembered in Two Player Mode and never splitting a Scoreboard
- `lib/engine/game.ts` — `createGame` sets the default Difficulty; added `chooseDifficulty`, which spreads the Game so the Round in progress, both Scoreboards and both Starters are untouched and returns the same Game for the Difficulty already chosen
- `lib/engine/computer.ts` — `computerMove(game, random)` now dispatches on `game.difficulty`; added the exported `Random` type, `winningCell` and `arbitraryCell`; the perfect-play search moved into `perfectCell`, unchanged
- `lib/engine/persistence.ts` — `readDifficulty` reads the stored Difficulty and falls back to `DEFAULT_DIFFICULTY` for anything that is not one of the three, with the same tolerance as the rest of the Game
- `lib/engine/index.ts` — exports `chooseDifficulty`, `DEFAULT_DIFFICULTY`, `Difficulty` and `Random`
- `lib/engine/computer.test.ts` — retargeted to Hard rather than deleted: the suite is now "computerMove at Hard", the helpers take a Difficulty, and every call injects a source that throws if it is read, so the never-loses proof (both when the person opens and when the Computer opens) also proves Hard takes no randomness
- `app/page.tsx` — renders `DifficultySelector` only in vs Computer Mode and passes the choice through `chooseDifficulty`; the Computer still moves after the same 500 ms pause with the Board locked, and `playComputerMove` hands `Math.random` in from the page

Public engine API, for later tickets to build on:

```ts
export type Difficulty = "easy" | "medium" | "hard";
export const DEFAULT_DIFFICULTY: Difficulty;              // "medium"
export type Random = () => number;                        // a value in [0, 1), e.g. Math.random
export interface Game {
  readonly round: GameState;
  readonly mode: Mode;
  readonly playerSide: Side;
  readonly difficulty: Difficulty;                        // applies only in vs Computer Mode
  readonly scoreboards: Scoreboards;                      // one tally per Mode, never per Difficulty
  readonly starters: Starters;
}
export function chooseDifficulty(game: Game, difficulty: Difficulty): Game;  // same Game for the same Difficulty
export function computerMove(game: Game, random: Random): number | null;     // random is read only by Easy and Medium
export function isComputerTurn(game: Game): boolean;                         // unchanged
```

How each Difficulty is implemented:

- **Easy** — `arbitraryCell` draws one of the empty Cells with `random`, and nothing else: it takes a Win or blocks a loss only when the drawn Cell happens to be that one. The drawn index is clamped into the Board, so a source that answers 1, a negative or anything past the range still yields an empty Cell.
- **Medium** — `winningCell(round, computerSide)` first, then `winningCell(round, personSide)`, then `arbitraryCell`. `winningCell` asks the engine's own `placeMark` which empty Cell would complete a line for a Side, using a copy of the Round in which that Side is the one to move, so the block is the Cell the person would win at on their turn. Both are forced answers and never read the source; only the fallback does. With two separate threats open the block is the first one in reading order, and the Round is lost either way.
- **Hard** — the search that landed in ticket 06, moved into `perfectCell` without change: it plays every continuation of the Round and takes the best score, so it never loses, and ties go to the lowest Cell index, so it is deterministic and ignores the source.

Verified: `npx tsc --noEmit` clean, `npx eslint app/page.tsx components/DifficultySelector.tsx lib` clean, `npx vitest run` 129/129 passing in 9 files (the previous 110 plus 19 new cases; `computer.test.ts` keeps its 10). Each new proof was checked by breaking the implementation and watching it fail: dropping the person's block from Medium failed the blocking case, making Easy ignore the source failed its two picking cases and Medium's random case, and replacing Hard's search with the first empty Cell failed "takes a Winning line" and both never-loses cases.

Notes for the next tickets:

- `chooseDifficulty` deliberately does not abandon the Round and asks for no confirmation: unlike a Mode or Side switch it cannot leave the Computer to inherit the person's turn, so the Board and both tallies are left exactly as they were. Changing it while the Computer is thinking restarts the 500 ms pause and the Mark lands at the new Difficulty.
- `computerMove` requires the random source at every Difficulty even though only Easy and Medium read it, so the type never promises a value the engine would have to invent itself; passing a source that throws is a supported way to show Hard does not touch it.
- `components/DifficultySelector.tsx` ships class names but no CSS, since `app/globals.css` is owned elsewhere. Like `.mode-selector`, it needs a rule; on screens at least 64rem wide the page grid places the Board, the Scoreboard and New Game explicitly, so the unstyled selectors auto-place below them.
- Still unwired, and out of scope here: no visible "Computer is thinking" message beyond the Board's lock and the turn line.
