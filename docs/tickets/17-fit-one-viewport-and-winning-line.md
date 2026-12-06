# 17: Fit the game to one viewport, and draw the Winning line where it is

**What to build:** The page asked to be scrolled, and the celebration of a Win did not point at the Win. Two separate faults, both reported from using the game: the layout stacked more than a screen can hold, and the laser of a Win ran through the middle of the Board whichever row or column had actually won.

**Blocked by:** None

**Status:** ready-for-human

- [x] Every band of the page shares one left and one right edge, so nothing is inset against anything else
- [x] The console is exactly as tall as the viewport, and the Board takes the height the other bands leave
- [x] On a phone the Board is as wide as the console, and every band under it still fits without scrolling
- [x] On a wide screen the Board and the rail of controls sit side by side, and the game still fits one screen
- [x] The celebration of a Win is drawn along the Winning line itself: a row runs along that row, a column down that column
- [x] The geometry of a Winning line is a named, tested unit rather than arithmetic inside a component
- [x] A Round whose saved Winning line the Board does not back still falls back to a fresh Round
- [x] Reduced motion changes no geometry: the same Board, in the same place, at the same size
- [x] `npx tsc --noEmit`, `npx eslint app components lib` and `npx vitest run` are clean
- [ ] Verified on a real phone and with a screen reader
- [x] Verified in Safari and Firefox, in particular the Board's container-based sizing

## Comments

**Implementation report (ticket 17).**

Two faults, one in the model of where a Winning line is and one in the layout that holds the
game. Measured afterwards in headless Chromium at seven viewports, with every one of the eight
Winning lines.

### The line went through the middle

`WinCelebration` drew its laser along the middle of its own square and then turned it about the
centre of that square. For a diagonal that is right, because a diagonal's midpoint *is* the
Board's centre. For a row or a column it is wrong every time: a top-row Win was a horizontal beam
at the Board's mid-height (straight through the middle row), a left-column Win a vertical beam at
its mid-width. Only two of the eight lines — the diagonals — ever came out right.

The geometry now lives in `lib/engine/winning-line.ts` as `winningLineGeometry`, which answers
with where the line starts, ends, its midpoint, its angle and its span, and the component draws
from that midpoint instead of the Board's:

```ts
// lib/engine/winning-line.ts
export function winningLineGeometry(line: WinningLine): WinningLineGeometry {
  const start = cellCentre(line[0]);
  const end = cellCentre(line[2]);

  return {
    start,
    end,
    midpoint: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
    angle: lineAngle(start, end),
    span: Math.hypot(end.x - start.x, end.y - start.y),
  };
}
```

The angle is folded to the line's slope rather than its direction (a rising diagonal is −45°, not
135°), because a beam has no arrowhead and the two describe the same line. `CELL_CENTRES` — 16, 50
and 84 of a 0–100 square — moved out of the component with it, and is now asserted against the
Cell indices rather than trusted.

Measured in the browser, comparing the centre of the drawn beam with the centre of the three
winning Cells: every one of the eight lines lands within 2px at every one of the seven viewports,
and the five lines whose centre is *not* the Board's centre are now attested to be off it.

### The page did not fit

`main` was a stack of bands with viewport-relative margins and a Board sized by width alone, so
its height was whatever the sum came to: 1024px tall on an 800px laptop, and taller still on a
phone in vs Computer Mode. The bands also disagreed about their width — the Board asked for
`32rem`, the Scoreboard for `22rem`, and the rest for `32rem` — so their edges never lined up.

The page is now one console:

- `main` is exactly one viewport tall (`100dvh`, with `100vh` for browsers that lack it) and every
  band is full width inside it, so there is one left edge and one right edge on the page.
- `.stage` holds the Board, sizes it with container units (`min(100cqmin, 34rem)`) and takes
  whatever height the bands leave. A short screen shrinks the Board instead of pushing the
  Scoreboard off the bottom. Its floor is 11rem, the smallest Board whose Cells still clear the
  44px touch target, and a screen too short even for that scrolls rather than overlapping.
- `--stack` is the one step between bands, fed from the viewport height, so spare height becomes
  even spacing instead of a void above and below the Board.
- On a screen 64rem or wider the console becomes two columns: the Board, and a rail holding
  everything else, centred against it. Below that the rail sits under the Board.

Measured, with the console scrolled to the top and nothing cut off:

| Viewport    | Fresh Round | Board | vs Computer + Win |
|-------------|-------------|-------|------------------|
| 360 × 640   | fits       | 347px | scrolls 20px     |
| 375 × 667   | fits       | 362px | fits             |
| 390 × 844   | fits       | 371px | fits             |
| 768 × 1024  | fits       | 525px | fits             |
| 1280 × 800  | fits       | 544px | fits             |
| 1440 × 900  | fits       | 544px | fits             |
| 1920 × 1080 | fits       | 544px | fits             |

No viewport scrolls horizontally. Reduced motion and the default motion preference give the same
numbers.

### Still open

The smallest phone in the densest state — 360 × 640, vs Computer Mode, Difficulty panel and Result
readout both showing — needs 20px more than the screen has, and scrolls by that much. Closing it
would mean either dropping the two explaining lines or shrinking the Cells below the 44px touch
target, so it is left as the graceful version: nothing overlaps, nothing is hidden, and every
other viewport and state measured needs no scroll at all. The last two boxes are for a person with
a real device: container units and `dvh` are the two things here most worth seeing on Safari and
Firefox.

### Files

`lib/engine/winning-line.ts` and its test are new; `lib/engine/index.ts` exports them;
`components/WinCelebration.tsx` draws from the geometry; `app/page.tsx` gains the stage and rail
wrappers; `app/globals.css` carries the console frame, the compact band sizes and the two-column
layout. `components/EditableName.tsx` shows the Side as the field's visible label, with the fuller
"Rocket name" kept as the field's accessible name, because the longer label left too little room
for the name it labelled on a phone.

### Audit of the open boxes

Run later against the production build, in three engines rather than the one: Playwright's
Chromium, Firefox 159 and WebKit 27.2.

**The cross-browser box is now ticked.** In Firefox and in WebKit: `cqmin` container units, `dvh`
and `justify-content: safe center` are all supported; the Board is square, sits inside its slot and
overflows nothing at 360×640, 390×844 and 1280×800; and all eight Winning lines land on the line
they belong to. The container-based sizing this ticket introduced is exactly what the box asked
about, and it works in both engines.

The bound on that claim, stated plainly: Playwright's WebKit is not macOS Safari and not iOS
Safari. The CSS engine is the same family, so layout is worth the tick; anything Safari-specific
about viewport units and chrome toolbars is not covered by it.

**The real-phone and screen-reader box stays open**, because I have neither. What was gathered in
its place: the page lays out at phone widths in all three engines, every Cell clears the 44px touch
target at the smallest Board the layout allows (48×48px at the 360×640 floor), and the accessibility
tree is as intended — the Board is a named group, each Cell announces its row, its column and the
Player whose Mark it holds, and a settled Round is announced through the live region as
`Rocket wins` or `Draw`. Reading it with something that speaks is still for a person.
