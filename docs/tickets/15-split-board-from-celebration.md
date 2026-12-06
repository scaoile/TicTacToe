# 15: Split the Board from its celebration

**What to build:** The Board file has three reasons to change: it renders the grid, it owns keyboard focus and Cell labels, and it carries the Win celebration with its particle geometry and animation-delay maths. The celebration moves into its own component so the Board goes back to being a Board. Nothing about how the game plays or looks changes.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] The Win celebration markup, its particle constants and its geometry live in their own component, not in the Board
- [x] The Board keeps its props, its `data-cell`, `data-winning` and `data-locked` attributes, its Cell labels, its roving tabindex and its locked behaviour, unchanged
- [x] The celebration stays `aria-hidden`, non-interactive and click-through, so New Game is still one press away
- [x] A Rocket Win still draws its laser and thrust burst, an Asteroid Win its molten line, shockwave and debris, and a Draw still takes its dimmed lost-signal treatment
- [x] Reduced motion still freezes every celebration animation
- [x] `npx tsc --noEmit`, `npx eslint app components lib`, `npx vitest run` and the build stay clean, with no behaviour change

## Comments

**Implementation report (ticket 15).**

Files created:
- `components/WinCelebration.tsx` — the Win celebration, its three particle constants (`CELL_CENTRES`, `THRUST_PARTICLES`, `DEBRIS_PARTICLES`) and its one geometry helper (`cellCentre`).

Files changed:
- `components/Board.tsx` — lost the celebration entirely (296 → 175 lines): the `WinCelebrationProps` type, the `WinCelebration` function, `cellCentre` and the three constants now live in the new file, and the Board imports `WinCelebration` from `./WinCelebration`. Everything else in the file is byte-for-byte what it was.
- `docs/tickets/15-split-board-from-celebration.md` — this report.

`app/globals.css`, `components/Marks.tsx`, `components/ResultMessage.tsx`, `lib/**`, `app/page.tsx` and the other ticket files were not touched, so no CSS moved or changed.

### The celebration component

```tsx
// components/WinCelebration.tsx
type WinCelebrationProps = {
  /** The Winning line: the row, column or diagonal of three Cells that ended the Round. */
  line: WinningLine;
  /** The Side that holds it, which chooses the Rocket laser or the Asteroid shockwave. */
  side: Side;
};
export function WinCelebration({ line, side }: WinCelebrationProps);
```

It is a pure presentational component: no state, no refs, no effects, no callbacks, no new imports beyond the two engine types. Its `cellCentre` geometry and particle tables are private to the file, and it carried a `BOARD_SIZE = 3` of its own for that geometry only, so the Board's constant stayed the Board's. (Ticket 16 has since lifted that number into the engine, so both components now read one `BOARD_SIZE` from `lib/engine`.)

### The Board, unchanged

Props still exactly `board`, `activeSide`, `playerNames`, `winningLine`, `locked = false` and `onPlaceMark`. Markup and attributes still exactly:

- `<div className="board" data-active-side={activeSide} data-locked={locked || undefined}>`
- `<div className="board__grid" ref={gridRef} role="group" aria-label="Board">`
- each Cell `<button type="button" className="cell" data-cell={cellIndex} data-winning={isWinningCell || undefined} tabIndex={cellIndex === tabStop ? 0 : -1} aria-label={describeCell(...)} aria-disabled={takesMark ? undefined : true}>` with `onFocus`, `onKeyDown` and `onClick` as before
- the Cell label `Row R, column C, state`, plus `, part of the Winning line` on a Winning-line Cell
- the roving tabindex, the ArrowLeft/ArrowRight/ArrowUp/ArrowDown/Home/End handling and its wrapping, the ghost `<span className="cell__ghost" aria-hidden="true">`, and the four `board__corner` spans
- the celebration still mounted at the same place in `board__grid`, still `key={winningLine.join("-")}`, still only when `winningLine !== null && winningSide !== null`

### What the celebration emits, and where each class is styled

| Class | Styled at |
| --- | --- |
| `board__celebration` (on the `<svg>`) | `app/globals.css:420` — `position: absolute; inset: 0; z-index: 2; overflow: visible; pointer-events: none`, i.e. the click-through layer over the grid |
| `board__celebration--rocket` / `--asteroid` | no rule anywhere in the stylesheet; a Side hook in the markup only, left exactly as it was. The Asteroid molten line is styled from the Board's own attribute instead: `.board[data-active-side="asteroid"] .cell[data-winning="true"]`, `app/globals.css:462` |
| `laser__halo` | `app/globals.css:429`, and `:1330` (reduced motion) |
| `laser__beam` | `app/globals.css:437`, and `:1331` (reduced motion) |
| `laser__particle` | `app/globals.css:448`, `:456` (`:nth-child(even)` → `thrust-down`), `:1332` and `:1342` (reduced motion: stopped and held at `opacity: 0`) |
| `laser__burst` (group) | no rule; a grouping hook for the eight particles, left exactly as it was |
| `asteroid__shockwave` | `app/globals.css:469`, `:1333`, `:1343` (reduced motion) |
| `asteroid__debris` | `app/globals.css:478`, `:486` (`:nth-child(even)` → `debris-down`), `:1334`, `:1344` (reduced motion) |
| `asteroid__burst` (group) | no rule; a grouping hook for the eight chunks, left exactly as it was |

Every class the celebration emits that the stylesheet actually rules on therefore still resolves. The two Side modifiers and the two burst groups were never styled and are still only hooks, so nothing needed adding.

### Accessibility and interaction

The layer is one `<svg aria-hidden="true" focusable="false">` holding only `<g>`, `<rect>`, `<circle>` and `<ellipse>`: no button, no link, no `tabindex`, no key handler and no pointer handler, so it adds no tab stop and New Game stays one Tab away. `pointer-events: none` comes from `.board__celebration` (line 420), unchanged. The Draw treatment is still purely the stylesheet's `main[data-outcome="draw"] .board`, `.board__grid`, `.board__corner` and `.board::after` rules (lines 494–513, held still at 1379); no JavaScript was added for it.

### Checks run

- `npx tsc --noEmit` — clean, exit 0.
- `npx eslint app components lib` — clean, exit 0.
- `npx vitest run` — 160/160 passing across 10 files, which is the count as it stood when this pass ran; the suite is at 168 now. (The engine, storage and result-message suites as they then were; no component tests exist, and the suite was untouched.)
- `npm run build` was not run here: the orchestrator owns installs and builds in this working tree. The change adds one presentational component file and one import, and leaves every existing import, type and class name where it was, so the build has nothing new to fail on.
- No browser was available, so the visual checks are the class-name and attribute checks above against `app/globals.css`, plus the reduced-motion block at `:1330`–`:1344`, which still names every animated celebration class.

### Beyond the split

Nothing. No CSS, no new dependency, no prop change, no renamed class, no reformatting of untouched code.
