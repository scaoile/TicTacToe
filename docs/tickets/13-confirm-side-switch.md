# 13: Confirm before a Side switch abandons a Round

**What to build:** Switching the person's Side in vs Computer Mode currently discards the Round in progress with no warning, which is the one place the game lets a Player escape a losing Board. It should ask first, exactly as a Mode switch does, and only when there is something to lose.

**Blocked by:** 12

**Status:** ready-for-agent

- [x] Switching the person's Side with at least one Mark on the Board asks for confirmation before the Round is abandoned
- [x] No confirmation is asked when the Board is empty, or when the Side already being played is chosen again
- [x] Declining leaves the Game exactly as it was: Board, active Side, Scoreboard and Starter all untouched
- [x] Accepting starts a new Round, still counting the abandoned one for nothing
- [x] The question lives in an engine predicate beside `needsModeConfirmation`, not in the page
- [x] Tests cover the predicate both with Marks on the Board and on an empty Board, that a declined switch changes nothing, and that the Mode switch keeps asking as it does today

## Comments

**Implementation report (ticket 13).**

Files changed: `lib/engine/game.ts`, `lib/engine/index.ts`, `lib/engine/mode.test.ts`,
`app/page.tsx`, this ticket file. Files created or deleted: none. `lib/engine/types.ts`,
`components/**`, `app/globals.css` and `docs/SPEC.md` are untouched: the Side question needs no
new state, no new component and no new dependency.

**1. The predicate, beside the Mode one.** `needsSideConfirmation` sits directly after
`needsModeConfirmation` in `game.ts` and mirrors it line for line: the two guards first, then the
same `game.round.board.some((cell) => cell !== null)` test for a started Round.

```ts
// lib/engine/game.ts, exported from lib/engine/index.ts
export function needsSideConfirmation(game: Game, side: Side): boolean;
```

`Side` is already exported, so the barrel gains one name and the API shape is unchanged
otherwise. It reads as one idea with its twin: the Mode question says the switch is to another
Mode, this one says the switch is in vs Computer Mode to another Side, and both then ask whether
a Mark is already down.

**2. `chooseSide` is untouched.** It still abandons the Round and opens a new one, so this ticket
moved no abandonment: only the decision to call it moved behind a question, which is exactly the
shape `switchMode` already had. `app/page.tsx` gains `SIDE_SWITCH_QUESTION`, worded the same way
as `MODE_SWITCH_QUESTION` — "Switching Side starts a new Round. The Round in progress will be
abandoned. Continue?" — and `handleChooseSide`, which is `handleSwitchMode` with the other
predicate and the other operation:

```tsx
function handleChooseSide(side: Side) {
  if (needsSideConfirmation(game, side) && !window.confirm(SIDE_SWITCH_QUESTION)) return;

  setGame((current) => chooseSide(current, side));
}
```

`ModeSelector` keeps its `onChooseSide` prop and is handed `handleChooseSide`; declining returns
before `setGame`, so the Game object is never replaced and the Board, the active Side, the
Scoreboard and the Starter are all left standing. The radio buttons stay controlled by
`game.playerSide`, which has not changed, so the Side being played stays the chosen one.

**3. Tests.** Eight cases added to `lib/engine/mode.test.ts`, in the file's existing style and
driving `chooseSide` only through the engine's public interface:

`needsSideConfirmation` — is false for an empty Board; is true once a Mark is on the Board and
the switch is to another Side; is false for the Side already being played, Marks or not; is false
in Two Player Mode, Marks or not; is false once the Round is over and the Board is empty again;
changes nothing when the person declines the switch; asks beside the Mode question, which keeps
asking as it does today.

`chooseSide` — abandons the Round for nothing once the person confirms the switch.

The decline case is proved the way the page decides it, through a two-line
`chooseSideAfterAsking(game, side, agrees)` helper in the test that copies the page's guard, and
asserts `toBe(game)`: the very same Game comes back, so nothing at all moved. The confirm case
plays four Marks so that Rocket, the person's Side, is one Mark from losing the top row, then
switches to Asteroid and checks that the fresh Round is empty and in progress, that the
Scoreboard is byte-for-byte the one the abandoned Round had, and that no Starter moved — the
abandoned Round counts for nothing and the person cannot walk away with the opening Mark.

Verified: `npx tsc --noEmit` clean, `npx eslint app components lib` clean, `npx vitest run` green
— 168 tests in 10 files, up from 160, every file still in `lib/engine`.

Deliberately left alone: `chooseSide` itself, as the brief asked; the page's `window.confirm` in
favour of a dialog component, since the Mode switch already asks this way and the spec rules out
UI dependencies; `docs/SPEC.md`, whose Mode-switch decision is the only one it records, and the
`**Status:**` line, which the orchestrator owns.
