# 09: Keyboard and screen reader play

**What to build:** The whole game can be played without a mouse and understood without sight. This ticket can run in parallel with other work after the tracer bullet is in place.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] Arrow keys move between Cells, and Enter or Space places a Mark
- [x] Focus is always visible and never gets trapped
- [x] Each Cell has an accessible label giving its row, column and state, for example "Row 1, column 2, empty"
- [x] A live region announces whose turn it is and the result of each Round
- [x] New Game and the Scoreboard controls are reachable and operable by keyboard
- [x] Manual verification with a screen reader is noted in the ticket when closed

## Comments

**Implementation report (ticket 09).**

Files changed:
- `components/Board.tsx` — roving tabindex, arrow/Home/End focus movement, an accessible label per Cell, `aria-disabled` on the Cells that will not take a Mark.
- `components/LiveRegion.tsx` (new) — the polite live region.
- `app/globals.css` — `:focus-visible` rings for Cells and for every control, plus the visually-hidden `.live-region` rule.
- `docs/tickets/09-keyboard-and-screen-reader-play.md` — this report.

`app/page.tsx`, `app/layout.tsx`, `components/Marks.tsx`, `components/Scoreboard.tsx`, `components/Starfield.tsx` and `lib/**` were not touched. `LiveRegion` is not wired in yet: the orchestrator adds it to `app/page.tsx` after this ticket.

### Keyboard behaviour

- **The Board is one tab stop.** A roving tabindex gives exactly one Cell `tabindex="0"` (initially Cell 0, then whichever Cell was focused last) and every other Cell `tabindex="-1"`. Tabbing out of the Board therefore continues to New Game and the Scoreboard as normal: no key is intercepted except the navigation keys below, and Tab is never `preventDefault`ed, so focus cannot be trapped.
- **Keys handled on a focused Cell:** ArrowLeft, ArrowRight, ArrowUp and ArrowDown, plus Home (first Cell) and End (last Cell). All of them are `preventDefault`ed so the page does not scroll.
- **Arrow wrapping rule: wrapping, not clamping.** ArrowLeft from column 1 wraps to column 3 of the same row, ArrowRight from column 3 wraps to column 1, ArrowUp from row 1 wraps to row 3 of the same column and ArrowDown from row 3 wraps to row 1. A key press therefore always lands on a Cell and focus never disappears off an edge. (Every Cell index 0–8 was checked against all six keys; all stay within 0–8 with the intended neighbour.)
- **Enter and Space place a Mark** natively: each Cell is a real `<button type="button">`, so both keys fire its `click`, so the Board does not also handle them (handling them too would place two Marks).
- **After the Round ends the Board takes no Marks but stays readable.** Cells are never `disabled`, so they stay focusable and announced; instead they carry `aria-disabled="true"` — every Cell once a Win has ended the Round, and each occupied Cell always — and the engine still rejects the move. A screen reader user can still arrow through the final Board and hear every Mark and whose Mark it is.
- **Accessible label of a Cell:** `Row R, column C, state`, where the state is `empty`, `Rocket` or `Asteroid`, e.g. `Row 1, column 2, empty`, `Row 2, column 3, Rocket`. A Cell of the Winning line gains `, part of the Winning line`. The grid is a `role="group"` labelled `Board`.
- The Mark illustrations are unchanged; they stay `aria-hidden`, so a Cell is announced by its label alone rather than by the vector art.
- No `disabled` attribute, no focus trap, and no custom focus management outside the Board's own arrow keys.

### LiveRegion API

```tsx
// components/LiveRegion.tsx
type LiveRegionProps = { message: string };
export function LiveRegion({ message }: LiveRegionProps);
```

It renders one `<div className="live-region" role="status">` holding `message`. `role="status"` is the polite live region, so it waits for the reader to finish and then announces the changed text; the `.live-region` rule clips it to one pixel rather than hiding it with `display: none`, which would silence it.

**What `app/page.tsx` must pass:** a single `message` string that changes on every turn and every result — for example `describeRound(round)` from the existing page helper (`"Rocket to move"`, `"Asteroid to move"`, `"Rocket wins"`, `"Draw"`) — imported as `LiveRegion` from `@/components/LiveRegion`. The region announces on change only, so the message must differ between announcements; a result that repeats the previous wording (two Asteroid Wins running) needs wording that differs, or the second is not re-announced.

### Checks run

- `npx tsc --noEmit` — the files this ticket owns are clean (`npx tsc --noEmit` reported no error in `app/**` or `components/**`). A repo-wide run at the end of this ticket does report five errors, all in `lib/engine/game.ts` and `lib/engine/persistence.ts`, because another ticket is concurrently adding `starters` to `Game`; none of them is in a file this ticket touches.
- `npx vitest run` — 56/56 passing, 4 files (the engine and storage tests; unchanged).
- `npx eslint components/Board.tsx components/LiveRegion.tsx` — clean (CSS is not covered by the ESLint config).
- The arrow-key mapping was exercised for all nine Cells against all six keys, and the label builder for sample Cells: every index stays within 0–8, left/right wrap along the row, up/down wrap along the column, and Tab/Enter produce no focus move.

### Manual verification still outstanding

Not run in this environment — no browser, no screen reader and no assistive technology available here, so **this ticket must not be considered visually or aurally verified**. A person still needs to check, on the deployed site:

1. **Real screen reader pass, not run here.** NVDA + Firefox on Windows, VoiceOver + Safari on macOS/iOS, and/or TalkBack on Android. Confirm each Cell is announced with row, column and state; that an occupied Cell is announced as unavailable; that the live region announces the turn after each Mark and the result when the Round ends; and that the repeated wording case above behaves.
2. Tabbing through the page: the Board is a single tab stop, the next Tab reaches New Game and the one after that Reset scores, Shift+Tab reverses cleanly, and focus never gets stuck inside the Board.
3. Arrow keys move focus visibly around the Board (including the row and column wrap), Home and End jump to the first and last Cell, and Enter and Space each place exactly one Mark.
4. The focus ring is clearly visible on Cells, New Game and Reset scores against the dark space background, and is not clipped at the Board's edges.
5. Once the Round is won or drawn, no Mark can be placed with the keyboard, and the finished Board still reads correctly.
6. Reduced motion and contrast are ticket 10's pass, not this one.
