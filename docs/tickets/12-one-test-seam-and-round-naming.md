# 12: One test seam and one name for a Round

**What to build:** Settle the structural debt the code review found. Result-message selection and the browser storage adapter move under the game engine and are re-exported from its barrel, so the engine's public interface is the only test seam and every test file lives inside the engine. The per-Round state type loses the name "Game", so that word means only the aggregate of Round, Scoreboards, Starters, Mode, Side, Difficulty and Player names. The Round-only overloads of `newGame` and `placeMark` leave the public API, so each operation has one shape and takes a Game. The five hand-written rocket/asteroid name branches collapse into one exported helper, and the three per-key record writers into one.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Every test file lives inside the engine module, and the only way the tests reach the code is through the engine's public interface
- [x] Result-message selection and the storage adapter are part of the engine and exported from its barrel; the page and the readout import them from there
- [x] The per-Round state type is named for a Round, not for a Game; "Game" names only the aggregate, and no exported symbol means a Round by the name Game
- [x] The public API offers exactly one way to start a Round and exactly one way to place a Mark, both over a Game
- [x] One exported side-name helper replaces every hand-written Rocket/Asteroid label in the engine, the components and the result copy
- [x] The three per-key record writers for Scoreboards, Starters and Player names become one shared helper
- [x] No test builds a Board by parsing stored JSON; positions are built by playing the state transitions
- [x] `npx tsc --noEmit`, `npx eslint app components lib` and `npx vitest run` are clean, and the suite still covers everything it covered before

## Comments

**Implementation report (ticket 12).**

Files moved, each with its test beside it, so that the engine's folder now holds every test file
there is:
- `lib/result-message.ts` → `lib/engine/result-message.ts`
- `lib/result-message.test.ts` → `lib/engine/result-message.test.ts`
- `lib/storage.ts` → `lib/engine/storage.ts`
- `lib/storage.test.ts` → `lib/engine/storage.test.ts`

Files changed: `lib/engine/types.ts`, `lib/engine/game.ts`, `lib/engine/computer.ts`,
`lib/engine/persistence.ts`, `lib/engine/index.ts`, `lib/engine/result-message.ts`,
`lib/engine/storage.ts`, `lib/engine/game.test.ts`, `lib/engine/difficulty.test.ts`,
`lib/engine/computer.test.ts`, `lib/engine/starter.test.ts`,
`lib/engine/result-message.test.ts`, `lib/engine/storage.test.ts`,
`components/ResultMessage.tsx`, `components/EditableName.tsx`, `components/ModeSelector.tsx`,
`app/page.tsx`, `README.md`, `GLOSSARY.md`.

Files created: none. Files deleted: none — `lib/` now holds `lib/engine/` and nothing else.

**1. One seam.** The result copy and the storage adapter are engine modules now, exported from
`lib/engine/index.ts`. Both keep their layering: `result-message` takes its randomness from the
caller through `RandomSource` and reads `otherSide` from `game.ts`; `storage.ts` is still the thin
boundary over a `StorageLike` whose every read and write is wrapped, so it never throws, and it
depends only on `game.ts`, `persistence.ts` and `types.ts` — never on the barrel, so there is no
cycle. The page and the readout import both from `@/lib/engine`. Every test file now imports from
`./index` and nothing else: `grep` for a test import other than `vitest` and `./index` comes back
empty, so the README's claim is literally true rather than nearly true.

**2. One name for a Round.** `GameState` is now `Round`, in `types.ts` and in `game.ts`,
`computer.ts`, `persistence.ts`, `index.ts`, `app/page.tsx` and every test. `Game` stays the
aggregate — the Round in progress plus the Mode, the Side the person plays, the Difficulty, the
Player names, each Mode's Scoreboard and each Mode's Starter — and its doc comment now says that a
Game outlives its Rounds. `GLOSSARY.md` gains the **Game** entry it was missing, in the glossary's
voice and placed after **Round**, whose `_Avoid_: Game, match` line is now backed by a term.

**3. One public shape per operation.** `newGame(): Round` and `placeMark(round, cellIndex): Round`
are gone. What is left is `newGame(game: Game): Game` and `placeMark(game: Game, cellIndex): Game`,
so there is exactly one way to start a Round and one way to place a Mark. The Round-level moves the
engine itself plays are `newRound(starter)` and `placeRoundMark(round, cellIndex)` in `game.ts`:
module exports that `persistence.ts` and `computer.ts` import directly, and that the barrel does not
re-export. `game.test.ts`, which drove the Round-level API, now drives the Game-level one and keeps
every behaviour it proved — all eight Winning lines for both Sides, a Draw, the ninth Mark being a
Win rather than a Draw, an occupied Cell and a Cell that does not exist being rejected, a Mark after
the end being rejected, and New Game clearing the Board while the Scoreboard stands.

**4. One side-name helper.** `sideName(side: Side): string`, exported from the barrel and reading
the one place the words live, `DEFAULT_PLAYER_NAMES`. `components/EditableName.tsx` and
`components/ModeSelector.tsx` each lose their own hand-written `side === "rocket" ? "Rocket" :
"Asteroid"` and call the helper instead. The result copy no longer branches on the Side at all:
`ResultKind` is `` `${Side}-win` | "draw" `` and `resultKind` returns `` `${outcome.side}-win` ``.
The two remaining `side === "rocket"` branches — `components/Marks.tsx` and
`components/WinCelebration.tsx` (the celebration moved out of `Board.tsx` while this ticket ran) —
choose which illustration or which effect to draw, not which name to write, so a name helper cannot
serve them; both are left as they were rather than dressed up with one.

**5. One record writer.** `withScores`, `withStarter` and `withPlayerName` are one `withKey`, typed
`<Fields extends object, Key extends keyof Fields>(fields, key, value: Fields[Key]): Fields` so each
call keeps the type of the record it was handed. `tally`, `flipStarter`, `renamePlayer` and
`resetScores` all go through it, and the win tally is `withKey(scores, outcome.side, …)` rather than
a second rocket/asteroid branch.

**6. No JSON-seeded boards.** `difficulty.test.ts` and `computer.test.ts` lost their `seeded(...)`
helpers, and with them `parseGame` as a way to build a position. Positions now come from
`vsComputerWith(difficulty, playerSide, rocketCells, asteroidCells)`, which plays the Marks a Mark at
a time from the Round's opening through `placeMark`; it refuses a pair of lists a Round could not
reach, since Rocket opens and so holds as many Cells as Asteroid or one more. Every case keeps its
behaviour, with positions re-chosen so that they are reachable. `starter.test.ts` lost its
`parseGame({ starters })` seeding too: each Mode's Starter is now moved the only way a person can
move it, by winning a Round in that Mode. `parseGame` is left doing the one job that is its own —
reading tolerant data — in `persistence.test.ts` and in the stored-value cases that remain.

Engine public API, as `lib/engine/index.ts` exports it:

```ts
// types.ts
export type Side = "rocket" | "asteroid";
export const CELL_COUNT: 9;
export type Cell = Side | null;
export type Board = readonly Cell[];
export type WinningLine = readonly [number, number, number];
export type Outcome =
  | { readonly status: "in-progress" }
  | { readonly status: "win"; readonly side: Side; readonly line: WinningLine }
  | { readonly status: "draw" };
export interface Round { readonly board: Board; readonly starter: Side; readonly activeSide: Side; readonly outcome: Outcome }
export type Mode = "two-player" | "vs-computer";
export const DEFAULT_MODE: Mode;
export const DEFAULT_PLAYER_SIDE: Side;
export type Difficulty = "easy" | "medium" | "hard";
export const DEFAULT_DIFFICULTY: Difficulty;
export interface Scores { readonly rocket: number; readonly asteroid: number; readonly draws: number }
export type Scoreboards = Readonly<Record<Mode, Scores>>;
export type Starters = Readonly<Record<Mode, Side>>;
export type PlayerNames = Readonly<Record<Side, string>>;
export const DEFAULT_PLAYER_NAMES: PlayerNames;
export const MAX_PLAYER_NAME_LENGTH: 20;
export interface Game {
  readonly round: Round; readonly mode: Mode; readonly playerSide: Side; readonly difficulty: Difficulty;
  readonly playerNames: PlayerNames; readonly scoreboards: Scoreboards; readonly starters: Starters;
}

// game.ts
export function createGame(): Game;
export function newGame(game: Game): Game;                                   // the only way to start a Round
export function placeMark(game: Game, cellIndex: number): Game;              // the only way to place a Mark
export function switchMode(game: Game, mode: Mode): Game;
export function needsModeConfirmation(game: Game, mode: Mode): boolean;
export function chooseSide(game: Game, side: Side): Game;
export function chooseDifficulty(game: Game, difficulty: Difficulty): Game;
export function renamePlayer(game: Game, side: Side, name: string): Game;
export function resetScores(game: Game, mode: Mode): Game;
export function otherSide(side: Side): Side;
export function sideName(side: Side): string;

// computer.ts
export type Random = () => number;
export function isComputerTurn(game: Game): boolean;
export function computerMove(game: Game, random: Random): number | null;

// persistence.ts
export function serializeGame(game: Game): string;
export function parseGame(text: unknown): Game;

// result-message.ts
export type RandomSource = () => number;
export type SettledOutcome = Exclude<Outcome, { status: "in-progress" }>;
export type ResultKind = `${Side}-win` | "draw";
export const RESULT_MESSAGES: Readonly<Record<ResultKind, readonly string[]>>;
export function resultKind(outcome: SettledOutcome): ResultKind;
export function resultMessage(outcome: SettledOutcome, playerNames: PlayerNames, random: RandomSource): string;
export function resultLineIndex(outcome: SettledOutcome, random: RandomSource): number;
export function resultLine(outcome: SettledOutcome, index: number, playerNames: PlayerNames): string;

// storage.ts
export type StorageLike = Pick<Storage, "getItem" | "setItem">;
export const STORAGE_KEY: string;
export function browserStorage(): StorageLike | null;
export function loadGame(storage: StorageLike | null | undefined): Game;
export function saveGame(storage: StorageLike | null | undefined, game: Game): void;
```

Not exported from the barrel, and so not part of that interface: `newRound`, `placeRoundMark`,
`sanitisePlayerName` and `isCellIndex`.

Verified: `npx tsc --noEmit` clean, `npx eslint app components lib` clean, `npx vitest run` green —
160 tests in 10 files, every file in `lib/engine`, the same count the tree had before this ticket.

Deliberately left alone: `components/Marks.tsx` and `components/WinCelebration.tsx`, whose side
branches pick art rather than names; the duplicate randomness type (`Random` in `computer.ts`,
`RandomSource` in `result-message.ts`), which is real debt but not one of this ticket's six points;
`app/globals.css`, `app/layout.tsx`, `docs/SPEC.md` and every other ticket file, including ticket
01, whose report is a record of the API as it stood then rather than a description of the tree
today.
