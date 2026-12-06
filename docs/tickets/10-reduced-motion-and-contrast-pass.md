# 10: Reduced motion and contrast pass

**What to build:** The game stays comfortable and readable for people who are sensitive to motion or have low vision, without losing any information.

**Blocked by:** 04, 05

**Status:** ready-for-human

- [x] With the system reduced-motion preference on, the starfield freezes and non-essential animation (flame flicker, tumble, ghost pulsing, particle bursts) is removed
- [x] With reduced motion on, a Win or Draw is still clearly shown through static highlighting and text
- [x] Text and key shapes meet contrast requirements against the dark background, including both accent colours
- [x] Contrast is checked for Cells, Marks, the Scoreboard, buttons and result messages

## Comments

**Implementation report (ticket 10).**

Files changed: `app/globals.css` and `components/Starfield.tsx`. Nothing else was touched: `components/Board.tsx`, `components/Marks.tsx` and `components/ResultMessage.tsx` needed no edit, because every cue this pass relies on was already in the markup — a Cell's `data-winning`, the Board's `data-active-side`, the page's `data-outcome`, and the outcome text itself — so the whole pass fits in the stylesheet plus the canvas. No dependency was added.

### Reduced motion

One `@media (prefers-reduced-motion: reduce)` block closes `app/globals.css`. It is unlayered, so it outranks `@layer components` whatever their specificity, and it is the single place the whole set is frozen. It covers every one of the sixteen `animation` declarations in the file:

| Frozen | What it was |
| --- | --- |
| `.space__nebula--veil` | nebula drift |
| `.mark` | Mark placement |
| `.mark__flame` | Rocket flame flicker |
| `.mark__engine-glow` | engine glow pulse |
| `.mark__rock` | Asteroid tumble |
| `.laser__halo`, `.laser__beam` | beam draw-in and flare |
| `.laser__particle` (both directions) | Rocket thrust burst |
| `.asteroid__shockwave`, `.asteroid__debris` (both directions) | Asteroid shockwave and debris |
| `main[data-outcome="draw"] .board::after` | lost-signal tear |
| `.result-message__tag::before` (Win and Draw beacons) | result beacon |
| `.board[data-active-side="asteroid"] .cell[data-winning="true"]` | molten Winning line |

The four transitions go too (`transition: none` on `.board`, `.cell`, `.cell__ghost`, `button:not(.cell)`), so the accent change, the hover ghost, the press and the control edges land at once rather than easing. There is no ghost pulsing in the stylesheet — the ghost is a Mark at a fixed opacity — and freezing the Mark animations stops it too.

**Settled frames, so nothing jumps and no rule loses information.** Three rules leaned on their own animation for something a reader needs, so the frame each settled on is written out:

- The Asteroid Win's molten glow: the keyframes supplied the `box-shadow`, so the `to` frame is now the static rule. Without this the line would have lost its glow entirely.
- The Draw's tear: the keyframes supplied its opacity, so it is held at `0.2`, the resting frame of the signal-lost keyframes. The dimming, the desaturated Marks and the "Signal lost" copy are unaffected.
- The three one-shot bursts: they finish invisible, so they are held at `opacity: 0` rather than left standing as a static spray of dots.

Everything else is safe by construction: `mark-place`, the flame, the glow and the tumble end on the illustration's own geometry (transforms and opacity only, so no layout moves), the nebula drift and the beam flare were pure pulse, and the drawing of the Rocket beam never depended on `laser-draw` — without the animation the beam renders at full length from the SVG geometry, so the Winning line is still struck through at rest.

**The starfield.** It already drew one frame under the preference; `components/Starfield.tsx` now also detaches its `pointermove` listener while the sky is still and returns the parallax centre to rest before drawing that frame, so nothing can nudge or redraw it. It re-arms the listener and restarts the loop if the preference flips back. Only the canvas is still re-seeded on a window resize, which is a new frame rather than movement.

**A Win and a Draw at rest.** No information depends on removed motion:

- Win: the three Cells of the Winning line keep a full-strength accent border (`6.3:1` Rocket, `5.1:1` Asteroid against their own wash), a stronger settled wash (`--accent-wash-strong`, 18% instead of the moving version's 11%) and a static glow; the Rocket laser is now a still beam through the line, the Asteroid line a still molten glow. The whole page wears the winning Side's accent through `data-active-side`, the status line reads "Rocket wins", and the result message repeats it.
- Draw: the Board keeps its dimmed fill, its dimmed and desaturated Cells, dimmed corner brackets, the still tear, the "Draw" status line and the result message in dim ink.

### Contrast

Measured with a throwaway Node script (no dependencies, nothing committed — it lived in `%TEMP%`), which parses the `:root` tokens straight out of `app/globals.css`, composites every surface stack in sRGB the way CSS does, and applies WCAG 2.x relative luminance. Thresholds: 4.5:1 body text, 3:1 large text, borders and graphical shapes.

The backdrop model matters, so it is stated: the page is `--space-void` under the `.space` gradient plus the two nebula washes, taken at the strength that reaches the content column (the veil is pinned top-left, its centre off the fold on a phone and left of the centred column on desktop; the flare bottom-right). The `peak` column of the script keeps both wash centres at full strength as a deliberate over-estimate, and every number below is reported on the realistic model with the peak noted where it is close.

Changed tokens, before → after:

| Item | Token / rule | Before | After |
| --- | --- | --- | --- |
| Cell border, empty | `--hud-line-faint` `rgb(150 200 255 / 0.12)` → `0.5` | **1.29:1 FAIL** | **3.42:1 pass** |
| Mode pill border, unchecked | `color-mix(--hud-line 80%)` → `--hud-line-faint` | **1.46:1 FAIL** | **3.48:1 pass** |
| Result box border, Rocket Win | `--result-accent` mix 34% → 60% | **2.10:1 FAIL** | **3.57:1 pass** |
| Result box border, Asteroid Win | `--result-accent` mix 34% → 60% | **1.89:1 FAIL** | **3.11:1 pass** |
| Draw Board frame | `--hud-line-faint` → `--hud-line` | would have become 3.4:1 and loud | stays a faint 1.6:1 frame, deliberately |
| Winning Cell border, reduced motion | wash 11% → 18% (`--accent-wash-strong`) | 7.48:1 / 5.55:1 | 6.33:1 / 5.10:1 |

Only lightness changed: `--hud-line-faint` keeps its `rgb(150 200 255)` hue and gains alpha, the two `color-mix` weights rise, and no colour was re-hued. The Draw's frame was moved to the decorative `--hud-line` on purpose: with the Cell grid token raised, keying the dimmed Board off it would have made a lost signal wear a bright frame.

Unchanged and passing (measured on the realistic backdrop, peak over-estimate in brackets):

- Title `--hud-ink` 14.79 (10.38); status line cyan 9.25 (6.49), amber 7.39 (5.18).
- Scoreboard: name 16.1, scores 10.07 / 8.04, draws label 9.09, draws value 16.1, side rules 5.47 / 4.46, reset button label 6.58 / 5.68.
- Buttons: label 6.58 / 5.68, border 3.67 (2.61) / 3.22 (2.33).
- Mode pills: label unchecked 9.02, checked 12.99, legend 9.02, hint 9.02, checked border 4.23.
- Result message: line 11.3 / 12.04 / 11.44, tag 7.07 / 6.02 / 6.46, left rule 7.07 Rocket and 6.46 Draw.
- Cells: hover border 4.58, winning border 6.33 / 5.10; Board panel border 4.56, corner brackets 7.03 / 5.64.
- Marks: Rocket hull lit 16.87, Asteroid body lit 6.06, Asteroid rim light 9.36.

Two things were still under 3:1 when this pass finished, both measured above: the Scoreboard and Mode panel frame at **1.64:1**, and the Marks' shadowed stops (Rocket `#333d4d` **1.54:1**, Asteroid `#14110e` **1.11:1**, against lit surfaces and rim lights of 16.87, 6.06 and 9.36).

**A later ticket settled one of the two and kept the other as a choice.** Ticket 14 gave the panel frames a token of their own at 3.5:1, so that exemption is closed. It also drew a contour along every outline that carries a Mark's identity, which measures 6.4:1 Rocket and 6.6:1 Asteroid on an occupied Cell, so the shape a reader identifies a Side by is no longer under the line. That was not a lightness-only change: it widened four outlines and added three where the art had none, and ticket 14 records why. The interior shadow stops above are still below 3:1 and stay there on purpose — they are the depth shading that makes the illustrations read as metal and rock, and the shape no longer depends on them. That is a deliberate choice, not a pass, and it is recorded as one rather than exempted away.

### Verification

- `npx tsc --noEmit` — clean, whole repo.
- `npx vitest run` — 128/129 pass, 8 of 9 files. The one failure is `lib/engine/difficulty.test.ts > computerMove at Easy`, in the engine work another ticket is editing concurrently; nothing in this ticket touches `lib/`.
- `npx eslint components/Starfield.tsx` — clean.
- The stylesheet compiles through the installed Tailwind v4 compiler (`@tailwindcss/node` 4.3.3 `compile()` + `build()`): 30,256 bytes out, all 16 keyframes emitted, the reduced-motion block emitted intact, and no opaque fallback introduced by the new `--accent-wash-strong` token (it goes through a custom property, like `--accent-wash`).
- Reduced-motion coverage was checked mechanically: every `animation:` declaration in the file was listed and matched against a rule in the reduce block, sixteen of sixteen, and the compiled output shows the block's final form.
- No test file was added. The spec's one test seam is the engine's public interface, and this ticket changes no rule; the checks that matter here (does the canvas really stop, does a token really clear 3:1) are a media-query listener and a colour computation, so they were run as throwaway scripts and are recorded above rather than left as assertions that only re-read the stylesheet.

### Left to check by hand

There is no browser in this environment, so nothing here is visually verified. On the deployed site:

1. With the OS reduced-motion setting on: the sky is still and stays still while the pointer moves; no flame flicker, tumble, beam draw, burst or shockwave; the nebula does not drift.
2. A Rocket Win and an Asteroid Win with reduced motion on: the Winning line reads as highlighted at a glance and the beam/glow is clearly static; a Draw still reads as a lost signal rather than a broken board.
3. The new Cell grid weight: `rgb(150 200 255 / 0.5)` is a real visual change (a clearly drawn 3×3 grid where there was a whisper). It is what 3:1 costs, but it is the one place this pass moved the look, so it wants a human eye on phone and desktop.
4. Mode pills, the result box frame and the Scoreboard with the raised borders — confirm the checked pill still reads as chosen against the stronger unchecked edge.
