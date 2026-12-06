# 14: Contrast on panel borders and Marks

**What to build:** Close the two contrast exemptions ticket 10 left standing. The panel borders that frame the Scoreboard and the Mode and Difficulty selectors are too faint to read as edges, and the Marks' darkest shading hides part of the shape both Sides are identified by. The panel frames are raised by lightness alone. The Marks pass because the shape they are identified by gains a contour, which meant widening the outlines as well as lightening them and drawing one where the art had none: a deliberate departure from lightness only, recorded below. The interior shadow stops stay where they are, below 3:1, as depth shading the shape no longer depends on.

**Blocked by:** None (can start immediately)

**Status:** ready-for-human

- [x] The Scoreboard panel border and the Mode and Difficulty panel borders reach at least 3:1 against the space behind them
- [x] The Marks stay legible as shapes: no outline or lit surface that carries a Mark's identity falls below 3:1 against its Cell
- [x] Both accent colours still pass for text and for shapes, and no passing token is weakened
- [x] The measured ratios before and after are recorded in this ticket, with the method used
- [x] The reduced-motion and Draw treatments still read correctly with the new lightness
- [x] Ticket 10's report says plainly which of its two exemptions this pass closed and which one remains, deliberately, as depth shading
- [x] The stylesheet still compiles through the installed Tailwind compiler and the build is unaffected

## Comments

**Implementation report (ticket 14).**

Files changed: `app/globals.css` and `components/Marks.tsx`, plus this ticket and ticket 10's report, which now says which of its two exemptions this pass closed and which stays. No dependency was added, no test file was added, and nothing outside those four files was touched.

### Panel frames

A third hairline token, `--hud-frame: rgb(150 200 255 / 0.5)`, now carries the frames of the Scoreboard, the Mode and Difficulty clusters and the Player name panel. It is the same hue as `--hud-line` with more alpha and nothing else: 0.22 → 0.5, no re-hue, still 1px.

It is a new token rather than a raised `--hud-line` because one rule has to stay faint: `main[data-outcome="draw"] .board` wears `--hud-line` so a lost signal does not wear a bright frame (ticket 10's table, row five). `--hud-line` therefore keeps its 0.22 and its comment now says what it is for — decoration only, the Draw Board frame and the Scoreboard's side rules.

The Player name panel is included even though the acceptance line names only the Scoreboard and the Mode and Difficulty panels: it is the same panel in the same row of the layout, and leaving one frame of three at 1.6:1 while its neighbours are drawn would be a bug of its own.

### The Marks

The decision: **a Mark is identified by its outline, not by its shading.** Each illustration keeps every gradient exactly as it was painted, and every path that makes up its silhouette now carries a static rim:

- Rocket, `#8899ad` at 1.5: the hull (which had a `#2b3445` outline at 0.6), and the two fins and the engine bell, which had none.
- Asteroid, `#a8987a` at 1.5: the body, which had a `#0f0d0b` outline at 0.8. This one is a path of its own, drawn after the craters and dust, because the rock already strokes a shadow along the dark limb (`rva-rock-shadow`, 2.2 wide, up to 0.8 alpha) — left on the body, that shadow would have dimmed the silhouette back to about 1.3:1 exactly where the rock is darkest. Drawn last, nothing can overpaint it.

Four things are deliberate here. The rim colours come from each illustration's own palette (steel for the brushed hull, dust for the rock) so neither is a foreign stroke. The width went up as well as the lightness, because 0.6 and 0.8 viewBox units render at roughly 0.4–0.6px in a Cell on a phone: a passing colour at that width is antialiased into a smudge, so the edge is now about 1px and actually resolves. The outlines are `round` joined, so the fins' acute corners do not throw miter spikes at the new weight. And the dark stops inside the outlines (`#333d4d` at 1.69:1, `#14110e` at 1.01:1) are untouched: they are depth shading, they are what makes the art read as metal and rock, and the shape no longer depends on them. Lifting them instead — ticket 10's estimate was `#6d6353` weathering the whole rock — would have flattened both illustrations to satisfy a number no reader is using.

### Method

Measured with a throwaway Node script (no dependencies, nothing committed — it lived in `%TEMP%`), the same approach ticket 10 used: it parses the tokens out of `app/globals.css` and the gradient stops and stroke attributes out of `components/Marks.tsx`, composites every surface stack in sRGB the way CSS does, and applies WCAG 2.x relative luminance. Thresholds: 4.5:1 body text, 3:1 large text, borders and graphical shapes.

Four details of the model, because they move the numbers:

1. **A panel's border pixel sits on the panel's own fill.** `background-clip` is `border-box`, so the 1px frame is its colour composited over the panel's translucent gradient over the space. Each frame is therefore reported twice: against the fill inside it and against the space outside it. The inner figure is the binding one.
2. **The space** is `--space-void` under the `.space` gradient (`void` → `--space-deep` at 58% → `#02030a`) plus the bottom radial glow, sampled at each panel's vertical band. The two nebula washes are left out of the headline numbers: the veil is pinned top-left and the flare bottom-right, both off the content column. The `peak` column keeps both at full strength as a deliberate over-estimate, exactly as ticket 10 did.
3. **The Cell** is its radial highlight (taken at its 0.08 centre strength rather than the ~0.01 it has at the Cell's mid-line) over its own colour over the Board's gradient over that space. A Winning Cell replaces its own colour with `--accent-wash` (11%) or, with motion off, `--accent-wash-strong` (18%), so those are the brighter — and harder — backgrounds a Mark can sit on.
4. **The Draw** filter is applied as CSS applies it: `.board__grid` paints its subtree as one isolated group, so a Mark pixel is the filtered colour at full opacity while the Cell's own paint is filtered at its own alpha and then composited over the unfiltered Board behind it.

Reproducing ticket 10's numbers was the check on the model: this pass measures the same items at 1.62 / 1.56 (they recorded 1.64), `#333d4d` at 1.69 (1.54), `#14110e` at 1.01 (1.11) and the Asteroid's lit body at 6.67 (6.06). The small drift is the backdrop being sampled per panel rather than one figure for the page; no pass/fail changes across it.

Changed tokens and rules, before → after:

| Item | Rule | Before | After |
| --- | --- | --- | --- |
| Scoreboard frame | `--hud-line` → `--hud-frame` (`rgb(150 200 255 / 0.22)` → `/ 0.5`) | **1.62:1 FAIL** (1.56 bottom edge) | **3.50:1 pass** (3.49) |
| Mode / Difficulty frame | same token | **1.61:1 FAIL** (1.56) | **3.50:1 pass** (3.49) |
| Player names frame | same token | **1.61:1 FAIL** (1.56) | **3.50:1 pass** (3.49) |
| Rocket hull outline | stroke `#2b3445` 0.6 → `#8899ad` 1.5 | **1.49:1 FAIL** | **6.37:1 pass** |
| Rocket lit fin outline | no outline → `#8899ad` 1.5 | **2.07:1 FAIL** | **6.37:1 pass** |
| Rocket shaded fin outline | no outline → `#8899ad` 1.5 | **1.39:1 FAIL** | **6.37:1 pass** |
| Rocket engine-bell outline | no outline → `#8899ad` 1.5 | **1.25:1 FAIL** | **6.37:1 pass** |
| Asteroid body outline | stroke `#0f0d0b` 0.8 → `#a8987a` 1.5 | **1.01:1 FAIL** | **6.58:1 pass** |

Those Mark figures are against an occupied Cell, the darkest background a Mark sits on. Three harder cases, all measured:

- The brightest Cell a Mark can be in — an Asteroid Winning Cell at the reduced-motion 18% wash: **4.25:1** Rocket, **4.38:1** Asteroid.
- The Mark's own accent glow, since each illustration throws a soft drop-shadow just outside its outline (45% Rocket, 40% Asteroid) which lifts the Cell where the outline meets it. At the half-strength a Gaussian leaves right at an edge, the Rocket's outline holds **3.94:1** and the Asteroid's **4.69:1**.
- Through the Draw filter, below.

So no state of a Cell drops any Mark's outline below 3:1.

Frames against the space outside them, which is the other edge a reader sees (top / bottom edge): 1.69 / 1.54 (desktop) and 1.67 / 1.51 (phone) before, **3.66 / 3.44** and **3.60 / 3.39** after. On the `peak` over-estimate the frames hold 3.44–3.51 against their own fills and 2.46–2.70 against the brightened space, which is the same bracket ticket 10 recorded for the buttons (2.61 / 2.33) and reads the same way: the model puts both wash centres on top of the content column, which the layout does not.

### The Draw and the still Win

Both still read, and both are now above the line rather than quietly under it:

- **Draw.** The filter dims the Marks and their Cells together. The Marks' outlines measure **3.23:1** Rocket and **3.30:1** Asteroid through it (1.29 and 1.00 before), so a drawn Board still shows which Side holds which Cell. Everything else about the treatment is untouched: the dimmed fill, the desaturated Cells, the dimmed corner brackets, the held tear at 0.2 and the "Signal lost" copy.
- **Reduced motion.** The static Win highlight is unchanged in value — `--accent-wash-strong` at 18%, the full-strength `--accent` border and the settled glow — and the raised frames do not compete with it, because they sit on the panels and not on the Board. The Winning Cell's Mark keeps 4.25 / 4.38 as above.

Nothing that passed was weakened: the drawn-edge token is still 0.5 (3.50:1 on a Cell; ticket 16 later found `--hud-line-faint` and `--hud-frame` holding that same value and kept one name for it, without moving the value), `--hud-line` is still 0.22 (1.55:1 as the Draw Board frame, deliberately), the Rocket accent still reads 10.43:1 and the Asteroid 8.33:1 on the Scoreboard fill, and the reduced-motion Winning border is untouched.

### The look

In the stylesheet, lightness is the whole of the change: the frame keeps its hue, its 1px weight and its radius.

In the Marks it is not the whole of the change. Four outlines went from 0.6 or 0.8 to 1.5, and three of them — the two fins and the engine bell — were added where the illustration had no outline at all. So this pass widened outlines and drew a contour where the art had none, which is a deliberate departure from lightness only, for the reason recorded under the Marks. At the old weight a passing colour antialiases into a smudge at roughly 0.4–0.6px on a phone, so a contour that had only changed colour would clear a ratio and still fail a reader. Every gradient in both illustrations is byte-identical, and the interior shadow stops stay as they were, below 3:1: they are depth shading, and the shape each Side is identified by is carried by the contour rather than by them. Neither illustration was flattened to make a shadow stop pass a number.

Two honest notes on what a reader will see. The panel frames are a real visual change — 0.5 is the Cell grid's weight, and a 1px line out of near-black cannot reach 3:1 without carrying weight, which is exactly what ticket 10 predicted when it deferred this. It is now the same drawn-edge strength everywhere the interface has an edge a reader has to resolve, which is a more coherent HUD than a strong grid inside weak frames. And the Marks gain a visible contour: a steel edge that reads as a darker line on the lit hull and a lighter one on the dark side, and a dusty edge on the rock, which the amber rim light along its top arc now sits just inside. Both are still the same rocket and the same asteroid — same shapes, same palette, same shading, one contour each.

### Verification

- The stylesheet compiles through the installed Tailwind v4 compiler (`@tailwindcss/node` 4.3.3, `compile()` + `build()` run over the real class names in `app/` and `components/`): 33,102 bytes out, `--hud-frame` emitted as a custom property at `rgb(150 200 255 / 0.5)` with no opaque fallback inlined, the Scoreboard's frame reading `border: 1px solid var(--hud-frame)`, `--hud-line` still at 0.22 with the Draw Board frame still on it, all 16 keyframes emitted and the reduced-motion block emitted intact.
- `npx tsc --noEmit` — clean, whole repo. The rim object is typed `as const` and spreads into the SVG attributes without a cast.
- `npx eslint app components lib` — clean, 0 errors and 0 warnings.
- `npx vitest run` — 160 tests pass, 10 of 10 files. That is the count when this pass ran, quoted as such; the suite is at 168 now.
- No test was added, for ticket 10's reason: the spec's one test seam is the engine's public interface, and what this ticket changes is a colour and a set of stroke widths. The checks that matter are a colour computation and a compiler run, both of which were done and are recorded above rather than left as assertions that only re-read the stylesheet.

### Left to check by hand

There is no browser in this environment, so nothing here is visually verified. On the deployed site:

1. The four panel frames at 0.5: confirm they read as drawn edges without competing with the Scoreboard's numbers, the Mode pills or the Board's own accent frame — and that the Draw Board frame still reads as the quiet one.
2. The Rocket's rim on a phone: the contour should read as a single line around hull, fins and engine bell, not as a doubled outline where the nose overlay covers the hull's stroke.
3. The Asteroid's rim against its existing amber rim light along the top edge: the two should read as one lit edge rather than a stripe.
4. A Draw with and without reduced motion: the Marks should still be identifiable as Sides while the Board reads as dimmed.
