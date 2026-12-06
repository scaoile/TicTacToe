# 16: Close the remediation review follow-ups

**What to build:** The review of tickets 12 to 15 left a short list of things worth settling rather than carrying. Two modules now hold one concept twice, the engine's purity claim in the README no longer matches the tree, one test assertion was narrowed while it was being rewritten, and two ticket reports describe a state the code moved past. None of it changes how the game plays.

**Blocked by:** 12, 13, 14, 15

**Status:** ready-for-agent

- [x] The randomness type is declared once and exported once, and every caller uses it
- [x] The Board's size is a single engine constant, not one copy per component
- [x] The panel frame colour has one token rather than two tokens holding the same value
- [x] The confirmation predicates share one helper for "the Round has Marks on the Board"
- [x] The convenience wrapper around the result line is gone from the public API, so there is one way to read a line out of the module
- [x] The page's two confirmation paths read as one idea rather than two copies of the same shape
- [x] The README describes the engine as it now is, including the storage adapter that sits at its edge, without claiming a purity the tree does not have
- [x] The engine's player-name helper is documented for what it actually returns, without merging the glossary's Player and Side
- [x] The narrowed Scoreboard assertion in the Starter tests is restored to the whole Scoreboard
- [x] Tickets 10 and 14 report the contrast outcome honestly: which values were raised, which remain deliberate depth shading, and why the outline carries the shape
- [x] The ticket reports that quote a test count match the suite's actual count, or say plainly that they quote the count at the time
- [x] `docs/SPEC.md` records that switching the person's Side also asks before abandoning a Round
- [x] `npx tsc --noEmit`, `npx eslint app components lib` and `npx vitest run` are clean

## Comments

**Implementation report (ticket 16).**

Files changed: `lib/engine/types.ts`, `lib/engine/computer.ts`, `lib/engine/result-message.ts`, `lib/engine/game.ts`, `lib/engine/index.ts`, `lib/engine/computer.test.ts`, `lib/engine/difficulty.test.ts`, `lib/engine/result-message.test.ts`, `lib/engine/starter.test.ts`, `components/Board.tsx`, `components/WinCelebration.tsx`, `app/page.tsx`, `app/globals.css`, `README.md`, `docs/SPEC.md`, and tickets 10, 14 and 15. No dependency was added, no test was added or removed, and nothing outside those files was touched. No behaviour changed.

### One randomness type

`computer.ts` declared `Random` and `result-message.ts` declared `RandomSource`, both `() => number`, and the barrel re-exported both. The one declaration now lives in `types.ts` beside the rest of the shared vocabulary:

```ts
/**
 * A source of randomness: a function answering with a number in [0, 1), exactly as
 * `Math.random` does. It is handed in by the caller rather than reached for by the engine, so
 * that the Computer's Easy and Medium play and the choice of a result line can be made
 * deterministic in a test.
 */
export type RandomSource = () => number;
```

`RandomSource` is the name kept, because it says what it is, a source: it is the type of `computerMove`'s `random` parameter and of `ResultMessage`'s `random` prop. `computer.ts` and `result-message.ts` import it from `./types`, `computer.test.ts` and `difficulty.test.ts` name it, and `index.ts` exports it once, from `./types`, in place of the two names it used to export.

### The Board's size

`components/Board.tsx` and `components/WinCelebration.tsx` each had a private `const BOARD_SIZE = 3`. It is the engine's now, next to `CELL_COUNT`, which is derived from it so the Board's dimension is stated once:

```ts
/** The number of Cells along one edge of the Board. */
export const BOARD_SIZE = 3;

/** The number of Cells on the Board. */
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
```

Both components import it from `@/lib/engine` and their private copies are gone. It means the same thing in both: Board's row arithmetic and keyboard wrapping, and the celebration's Cell-centre geometry.

### One frame token

`--hud-line-faint` and `--hud-frame` both held `rgb(150 200 255 / 0.5)`. One token, `--hud-frame`, now carries every drawn edge: the Cell grid, a control's boundary and a panel frame. The three rules that used `--hud-line-faint` (`.cell`, `.editable-name__input` and the Mode and Difficulty pills) point at `--hud-frame`; nothing else moved, no value changed, and the Draw Board frame stays on the faint `--hud-line` at 0.22 exactly as it was. `--hud-frame` is the name kept because after the merge it names what it draws, while "faint" would name a faintness it no longer has next to `--hud-line`.

### One "has Marks" test

Both confirmation predicates ended with their own copy of the same Board scan. They now share one:

```ts
/**
 * Whether the Round has been started: at least one Mark is on the Board. It is the test both
 * switches share, since a Mode switch and a Side switch abandon a Round on the same condition:
 * one still on an empty Board costs the person nothing.
 */
function roundHasMarks(game: Game): boolean {
  return game.round.board.some((cell) => cell !== null);
}
```

`needsModeConfirmation` and `needsSideConfirmation` keep their own conditions — another Mode, vs Computer Mode, another Side — and both now end on `return roundHasMarks(game);`. `mode.test.ts` covers them unchanged.

### The result line, one way out

`resultMessage(outcome, playerNames, random)` was a wrapper production never called, since `components/ResultMessage.tsx` picks its line once and then fills it. Removed:

```ts
// before — in lib/engine/result-message.ts, and re-exported from index.ts
export function resultMessage(
  outcome: SettledOutcome,
  playerNames: PlayerNames,
  random: RandomSource,
): string {
  return resultLine(outcome, resultLineIndex(outcome, random), playerNames);
}
```

What is left is the pair, `resultLineIndex` then `resultLine`, and `resultLineIndex`'s doc now says outright that a line is read out with the two together, the index first.

The tests keep every behaviour they proved, composing the pair through a small local helper:

```ts
// lib/engine/result-message.test.ts
function readLine(
  outcome: SettledOutcome,
  playerNames: PlayerNames,
  random: RandomSource,
): string {
  return resultLine(outcome, resultLineIndex(outcome, random), playerNames);
}
```

The `resultMessage(...)` calls became `readLine(...)` calls with the same arguments, and the two describe blocks were renamed for what they now cover, `reading a line out` and `the names in a result line`. No case was dropped or weakened.

### One shape for the page's two switches

`handleSwitchMode` and `handleChooseSide` were the same handler twice, and so were their two question strings. Both go through one function now, and the question is built from the one word that actually differs:

```ts
/** What the person switches, as the question about abandoning the Round names it. */
type SwitchName = "Mode" | "Side";

/** The half of that question both switches ask in the same words: what the switch costs. */
const ABANDONED_ROUND_WARNING = "The Round in progress will be abandoned. Continue?";

/** What the person is asked before a switch abandons the Round in progress. */
function abandonRoundQuestion(switchName: SwitchName): string {
  return `Switching ${switchName} starts a new Round. ${ABANDONED_ROUND_WARNING}`;
}

/**
 * Both switches start a fresh Round, so both go through here: the person is asked first when
 * the switch would abandon a started Round. The question still names what is being switched,
 * because a Mode and a Side are two different things to the person choosing.
 */
function handleSwitch(
  switchName: SwitchName,
  needsConfirmation: boolean,
  switchGame: (game: Game) => Game,
) {
  if (needsConfirmation && !window.confirm(abandonRoundQuestion(switchName))) return;

  setGame(switchGame);
}

function handleSwitchMode(mode: Mode) {
  handleSwitch("Mode", needsModeConfirmation(game, mode), (current) =>
    switchMode(current, mode),
  );
}

function handleChooseSide(side: Side) {
  handleSwitch("Side", needsSideConfirmation(game, side), (current) =>
    chooseSide(current, side),
  );
}
```

The person is still asked "Switching Mode…" or "Switching Side…", so the two stay different choices in their words, and the engine still decides when to ask, through `needsModeConfirmation` and `needsSideConfirmation`.

### README

The tree row said the engine is "The game rules, pure and framework-independent", which stopped being true when the storage adapter moved in under the barrel. It now reads:

| Path | What it holds |
| --- | --- |
| `lib/engine/` | The game rules, plus the thin storage boundary at their edge. Reached only through the barrel. The only test seam. |

The test paragraph lost its "one pure, framework-independent engine" claim and keeps its "only test seam" sentence, which is true. It also says in one sentence what the edge is: the adapter is handed the storage it writes through and never throws, so a failed read or write leaves the Game running and simply stops remembering.

### The player-name helper

`sideName`'s doc claimed a Side's name and its Player's name are one thing, which is neither what the glossary says nor what the function returns. It now says it returns the default Player name of a Side: where a Player's name starts out, while the Side is the faction that holds Marks and scores and the Player is whoever controls it. `Player` and `Side` stay two entries in `GLOSSARY.md`.

### The Starter test

The Draw assertion in `starter.test.ts` had been narrowed to the draws count, which stopped pinning the Wins each Mode had already tallied. It is back to the whole Scoreboard:

```ts
expect(drawn.scoreboards).toEqual({
  "two-player": { rocket: 1, asteroid: 0, draws: 1 },
  "vs-computer": { rocket: 1, asteroid: 0, draws: 0 },
});
```

That Game has a Rocket Win behind it in either Mode, so the assertion fails if a Win is lost, double-counted or moved to the other Mode.

### Ticket honesty

- **Ticket 14** no longer claims the look changed by lightness only. Its report now says the stylesheet moved by lightness alone and the Marks did not: four outlines went from 0.6 or 0.8 to 1.5 and three were added where the art had none, a deliberate departure from lightness only, because at the old weight a passing colour antialiases into a smudge on a phone. Its acceptance line about ticket 10's exemptions now asks for the honest record rather than their removal, and its "nothing weakened" paragraph no longer names a token that ticket 16 has merged.
- **Ticket 10** no longer says both of its exemptions were removed. It says the panel frames were raised to 3.5:1, so that one is closed; that the identity-carrying contour now measures 6.4:1 Rocket and 6.6:1 Asteroid; and that the interior shadow stops are still below 3:1 on purpose, as depth shading the shape no longer depends on. That is a documented deliberate choice, not a pass. Its measurements are left exactly as that pass recorded them, and no art was changed to make the old wording true.
- **Test counts.** The reports in tickets 14 and 15 still quote 160 tests, and now say plainly that this is the count when each pass ran, beside the suite's present 168.
- Ticket 15 also carries a one-clause note that its `BOARD_SIZE = 3` has since been lifted into the engine, so its report does not describe a component that no longer has that shape.

### SPEC

The "Mode switch behaviour" decision gained one sentence: choosing the other Side in vs Computer Mode discards the Round, starts a new one, and shows the same confirmation only when at least one Mark is on the Board. Nothing else in `docs/SPEC.md` was rewritten.

### Verification

- `npx tsc --noEmit` — clean, whole repo.
- `npx eslint app components lib` — clean, 0 errors and 0 warnings.
- `npx vitest run` — 168 tests pass, 10 of 10 files, the count unchanged by this ticket.
- No test was added or removed: this is a clean-up, and what it changes is a name, a constant, a token, a helper, a wrapper and some prose.

### Left alone on purpose

- The Draw Board frame stays on `--hud-line` at 0.22, faint, as ticket 10 decided, and `--hud-line` keeps its "decoration only" comment.
- The historic reports in tickets 05, 07, 08 and 12 still describe the two randomness types and `resultMessage` as they were at their time. They are records of their pass rather than descriptions of the tree, and rewriting them is not this ticket's business.
- The merge did not stretch to a third, tidier token name: one of the two existing tokens had to be kept, and keeping one of them was the point.
