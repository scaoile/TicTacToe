# 04: Sci-fi look, mobile-first

**What to build:** The game takes on its realistic Rocket vs Asteroid identity: a deep-space background, a holographic HUD Board, detailed illustrated Marks, and a glow that tells you whose turn it is. The layout is designed for phones first and scales up to desktop.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] Orbitron is used for headings and Rajdhani for body text, loaded through the framework's built-in font loader
- [x] The background has a parallax starfield, a faint nebula and a distant planet
- [x] The Board looks like a holographic HUD panel (thin glowing borders, scanline texture, corner brackets)
- [x] The Rocket Mark is a detailed vector illustration with metallic shading and a flickering engine flame
- [x] The Asteroid Mark is a detailed, cratered vector illustration with rim lighting and a slow tumble
- [x] The Board glow and interface accents are cyan for Rocket and amber-orange for Asteroid, following the active Side
- [x] Hovering an empty Cell shows a ghost of the active Side's Mark
- [x] Placing a Mark animates it into its Cell
- [x] The layout works from 360px wide upwards with Cells large enough to tap accurately, and uses wider screens in a balanced way
- [x] No raster images and no third-party UI or animation libraries are used

## Comments

**Implementation report (ticket 04).**

Files created: `components/Starfield.tsx`; `app/globals.css` was rewritten. Files changed: `app/layout.tsx`, `components/Board.tsx`, `components/Marks.tsx`. Nothing was added to `public/`, no dependency was added, and no markup outside those files was touched.

**Public interface for later tickets**

- `Board` keeps its prop names, with `activeSide` now required:
  `{ board: Board; activeSide: Side; winningLine: WinningLine | null; onPlaceMark: (cellIndex: number) => void }`.
  Its root is `.board` with `data-active-side={activeSide}`; every Cell still carries `data-cell={cellIndex}` and `data-winning` on the Winning line.
- `Mark` takes `{ side: Side }`. Class names: `.mark`, `.mark--rocket`, `.mark--asteroid`, and the inner groups `.mark__flame`, `.mark__engine-glow`, `.mark__rock`; `data-mark={side}` is kept.
- `Starfield` takes no props and renders only the canvas.
- Accent tokens live in `app/globals.css`: `--accent-rocket` (`#22d3ee`), `--accent-asteroid` (`#fb923c`), and the live `--accent`, `--accent-glow`, `--accent-line`, `--accent-wash`. `:root:has([data-active-side="asteroid"])` repaints the interface from the Board's data attribute, so anything styled with `--accent` follows the turn without a duplicated component.
- Scoreboard styling hooks: `scoreboard`, `scoreboard__side` (each `[data-side]` gets its own accent), `scoreboard__name`, `scoreboard__score`, `scoreboard__draws`, `scoreboard__reset`. Only those class names are styled; its markup is untouched.
- Layout: from 64rem, `main:has(> .board):has(> .scoreboard)` puts the two panels side by side with New Game under the pair. It is keyed on the panels being present, so a page that arranges them differently wins.
- Animations for ticket 10: all of them are declared in `app/globals.css` through the named keyframes `mark-place`, `rocket-flame`, `rocket-glow`, `asteroid-tumble` and `nebula-drift`, with their durations in `--motion-flicker`, `--motion-place`, `--motion-ember`, `--motion-tumble` and `--motion-nebula`. The canvas loop already honours `prefers-reduced-motion` by drawing one frozen frame; the CSS keyframes do not yet, which is ticket 10's remaining half.

**Verification.** `npx tsc --noEmit` clean, `npx eslint` clean on the touched files, `npx vitest run` 56/56. The stylesheet compiles through the installed Tailwind v4 compiler without errors. Sizes: at a 360px viewport the Board is 340px wide and each Cell is about 103px, so the touch target is roughly twice the 44px minimum; the Board grows to 34rem and sits beside a 22rem Scoreboard from 64rem.
Left to check by hand on the live site: the ghost appears on hovering an empty Cell, a placed Mark springs into its Cell, the accents flip to amber on Asteroid's turn, and the starfield drifts when the page is pointed at.

**Note.** The gradient ids inside the Marks repeat across instances: every copy defines identical gradients, so the first one in the document paints them all. That keeps `Mark` hook-free and usable from any component; if the art ever has to differ per Cell, those ids need a `useId`.
