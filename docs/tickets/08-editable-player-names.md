# 08: Editable Player names

**What to build:** Each Player's display name can be edited, and the names appear on the Scoreboard and in messages. Scores belong to the Side, so renaming never changes them.

**Blocked by:** 02

**Status:** ready-for-agent

- [x] The default names are "Rocket" and "Asteroid"
- [x] Each Player's name can be edited in place
- [x] Edited names persist across reloads and fall back to the defaults if saved data is bad
- [x] Renaming a Player leaves the Scoreboard unchanged
- [x] Empty or overlong names are handled sensibly, by reverting to the default or limiting the length
- [x] Tests cover renaming leaving the Scoreboard unchanged and the persistence fallback

## Comments

**Implementation report (ticket 08).**

Files created:

- `lib/engine/player-names.test.ts` — 20 cases: the default names; renaming one Side and leaving the other; a rename after a Win leaving both Scoreboards, both Starters and the Round untouched; a rename mid-Round leaving the Board and the active Side alone; a no-op rename returning the same Game (including one that only differs by surrounding spaces); the Mode, `playerSide` and Difficulty surviving a rename; trimming, squeezing internal whitespace, capping at the maximum, cutting so no trailing space is left, reverting to the default for empty and whitespace-only names, and keeping a name of exactly the maximum length; names round-tripping through `serializeGame`/`parseGame`; and ten kinds of unusable stored name falling back to the defaults, one bad name beside a good one, and no throw in any case
- `components/EditableName.tsx` — one Side's Player name, edited in place

Files changed:

- `lib/engine/types.ts` — added `PlayerNames` (`Readonly<Record<Side, string>>`), `DEFAULT_PLAYER_NAMES` (`{ rocket: "Rocket", asteroid: "Asteroid" }`), `MAX_PLAYER_NAME_LENGTH` (20) and `playerNames` on `Game`, documented as a label that never splits a tally
- `lib/engine/game.ts` — `createGame` starts with the default names; added `renamePlayer` and the private-to-the-module `sanitisePlayerName`, plus the `withPlayerName` helper beside `withScores` and `withStarter`
- `lib/engine/persistence.ts` — `readPlayerNames` reads each stored name through the same sanitiser a rename uses, so a name saved by an older build is trimmed and cut on the way back in, and a missing, wrongly-typed or empty one becomes the Side's default name
- `lib/engine/index.ts` — exports `renamePlayer`, `DEFAULT_PLAYER_NAMES`, `MAX_PLAYER_NAME_LENGTH` and `PlayerNames`
- `lib/engine/persistence.test.ts` — three bad-name entries added to the 24-strong `BAD_DATA` table, so the existing "falls back to clean defaults" invariant now covers names too
- `components/Scoreboard.tsx` — takes `playerNames` and shows each Player's name over its Side's tally; the local `sideName` helper is gone, and the `data-side` attribute stays because the accent belongs to the Side
- `components/Board.tsx` — takes `playerNames` and announces a Cell holding a Mark by the name of the Player who placed it
- `app/page.tsx` — renders `.editable-names` (a `role="group"` labelled "Player names") holding one `EditableName` per Side, renames through `renamePlayer`, and reads the status line, the live region, the Board and the Scoreboard off `game.playerNames`
- `app/globals.css` — `editable-names`, `editable-name`, `editable-name__label` and `editable-name__input`, plus the desktop grid slot for the new panel and the input in the reduced-motion `transition: none` list
- `lib/result-message.ts`, `lib/result-message.test.ts` and `components/ResultMessage.tsx` — the result copy became templates over the Player names in the follow-up note at the bottom; `app/page.tsx` passes `game.playerNames` to `ResultMessage`

Public engine API, for later tickets to build on:

```ts
export type PlayerNames = Readonly<Record<Side, string>>;
export const DEFAULT_PLAYER_NAMES: PlayerNames;        // { rocket: "Rocket", asteroid: "Asteroid" }
export const MAX_PLAYER_NAME_LENGTH = 20;              // the cap a name is cut to
export interface Game {
  readonly playerNames: PlayerNames;                   // a label only: never a key into a tally
}
export function renamePlayer(game: Game, side: Side, name: string): Game;  // same Game for the same name
```

`EditableName`'s props, which are all it takes:

```ts
type EditableNameProps = {
  side: Side;                        // picks the label ("Rocket name") and the accent
  name: string;                      // the name the Game holds, shown whenever not being edited
  onRename: (name: string) => void;  // the typed name, handed to the Game to tidy and keep
};
```

Sanitising rules, and why:

- **Trim, then squeeze.** Whitespace around the name goes, and a run of whitespace inside it becomes one space, so a pasted name cannot carry a tab-newline garble into the Scoreboard or an announcement.
- **Cap at 20 (`MAX_PLAYER_NAME_LENGTH`).** Room for a first name and a call sign, short enough that the name still fits the Scoreboard's row beside a 1.7rem score on a 360px phone. The field also carries the cap as `maxLength`, so nothing is typed only to be cut off on commit; the engine caps as well, because a stored or hand-written name reaches it without passing a field.
- **Empty means the default.** A name that is empty once trimmed reverts to that Side's default name ("Rocket" / "Asteroid") rather than to the previous name, so a Player always has something to be announced by. Anything that is not a string is treated as empty, which is what makes parsing tolerant.
- **Cut, then trim the cut.** Capping can land on the space between two words, so a trailing space left by the cut is dropped. Tidying cannot empty a name that was not already empty, because trimming guarantees a non-space first character.

Two judgement calls on where a name is shown:

- **Board Cell labels use the Player's name, not the Side's** — "Row 1, column 2, Ada", and ", part of the Winning line" as before. The Mark in a Cell is always that Side's Player's Mark, and the Scoreboard already speaks in Player names, so one name per Side reads consistently everywhere. The Side stays visible where it is the actual subject: `ModeSelector`'s Side choice and its "Computer plays Asteroid" hint keep Side names, since that control picks a Side rather than a Player.
- **Result messages name the Players too** — see the follow-up note at the bottom, which closed the "the names appear on the Scoreboard and in messages" half of the ticket's opening paragraph after this report first shipped with the result copy still hardcoded to the two Side names.

Verified after the follow-up: `npx tsc --noEmit` clean, `npx eslint app components lib` clean, `npx vitest run` 156/156 passing in 10 files (129 before this ticket, plus 20 new cases in `player-names.test.ts` and 7 more in `result-message.test.ts`; `persistence.test.ts` keeps its 19 and runs three more stored-name inputs through its existing table).

Notes for the next tickets:

- `EditableName` never sanitises: it holds the keystrokes in a local draft and hands the raw text over on Enter or blur, so the Game stays the only authority on what a name is worth and the field follows whatever comes back. Escape drops the draft, and the field falls back to `name` without a commit on the following blur.
- The field shows the committed name whenever it is not being edited, so a save restored on mount, or a rename arriving from elsewhere, appears without an effect racing the person's typing.
- Still unwired: no visible hint that Enter commits and Escape reverts — that belongs with ticket 09's keyboard and screen-reader pass. The `.editable-names` panel is a `role="group"` with an `aria-label`, and each field's accessible name is the Side plus "name", e.g. "Asteroid name".
- Visual check on the deployed site is still owed: the panel's two fields stack below roughly 20rem of panel width and sit side by side above it, and the desktop grid was given a slot for the panel so it takes a full row between the status line and the Mode switch.

**Follow-up: the Player names reach the result copy (ticket 08, "names … in messages").**

Files changed:

- `lib/result-message.ts` — `RESULT_MESSAGES` is now templates over the two Players' names rather than lines with a Side's name baked in, and `resultMessage` fills them in
- `lib/result-message.test.ts` — rewritten around the templates: the existing guarantees are re-checked against rendered lines, worked out by the test itself rather than by the module, and the interpolation has cases of its own
- `components/ResultMessage.tsx` — takes `playerNames` and hands them to `resultMessage`
- `app/page.tsx` — passes `game.playerNames` to `ResultMessage`

New signatures:

```ts
export const RESULT_MESSAGES: Readonly<Record<ResultKind, readonly string[]>>;  // 5 templates per kind
export function resultMessage(
  outcome: SettledOutcome,
  playerNames: PlayerNames,
  random: RandomSource,
): string;

type ResultMessageProps = {
  outcome: SettledOutcome;
  playerNames: PlayerNames;   // new: the chosen line is written over these names
  random?: RandomSource;      // unchanged: Math.random unless a test supplies its own
};
```

What changed in the copy, and why:

- Two placeholders, `{winner}` and `{other}`: the Player whose Side won, and the other Player. They are filled from `PlayerNames` by Side, so the copy never has to know which Side the line is for.
- Every Win line names its winner, and five of the ten name the runner-up as well, so a renamed Player always appears in the message rather than only in the lines that happen to mention both. The five-per-kind count, the dry mission-control voice and the Side-specific imagery (laser and thrust for Rocket, molten line and debris for Asteroid) are kept.
- The Draw lines are unchanged and name nobody: a Draw belongs to neither Player, and they carry no placeholder to fill.
- Filling goes through a replacement function rather than a replacement string, so a name holding a dollar sign is written in as typed instead of being read as a replacement pattern. A test pins this.
- `resultMessage` still ignores the names when choosing: the index comes from the injected randomness alone, so the same outcome and the same randomness give the same line whatever the names are, and only the words inside it change.

Test results: `lib/result-message.test.ts` is 15 cases (8 before, 7 new). The new ones prove a renamed Player appears in every Win line, that each line names the right Player by Side (the two-Sided case of one line is asserted verbatim), that no placeholder survives into the message, that every Win template names its winner, that the Draw names nobody, that changing only the names changes only the names, and that a `$` in a name is filled in literally. The pre-existing cases now run twice over, with the default names and with renamed ones, and their expected lines are rendered by the test rather than read from `RESULT_MESSAGES`, so a line that never gets its names filled in fails.

`npx tsc --noEmit` clean, `npx eslint app components lib` clean, `npx vitest run` 156/156 passing in 10 files.

Still unwired: nothing in the ticket's opening paragraph is left — the names appear on the Scoreboard, in the status line, in the live region and in the result message. One wrinkle worth knowing: `ResultMessage` picks its line on every render, so a rename made while a settled result is on screen re-picks the line at the same time as it changes the names inside it. That re-picking was already the case before this follow-up; if the line should hold still while a Round's result is displayed, that is a ticket 05 change, not this one.
