# 11: README and ship checklist

**What to build:** The project is documented and verified, ready to be pushed to GitHub and imported into Vercel with the default settings.

**Blocked by:** 05, 07, 08, 09, 10

**Status:** ready-for-human

- [x] A README explains what the game is, how to run it locally and how to deploy it to Vercel
- [x] A clean install and a production build both succeed
- [x] The unit tests pass
- [ ] On the deployed site, the three pass criteria are verified: Players take turns, a Win or Draw is announced, and New Game starts over
- [ ] The deployed site is checked on a 360px-wide screen and on desktop
- [x] The glossary in the project's GLOSSARY.md still matches the language used in the game

## Comments

**Implementation report (ticket 11).**

Files: created `README.md` and `app/icon.svg`, deleted `app/favicon.ico`, edited this ticket. Nothing under `app/`, `components/` or `lib/` was edited and no dependency was added, removed or bumped. Two of the six boxes are ticked only on evidence that this environment can produce, so the two that need a browser and a deployment are left open — see "Left for the person shipping" below.

### README.md

One screen of reading, in the project's voice: what the game is (the two Sides, the accent that follows the turn, the two Win celebrations, the Draw as a lost signal, the mission-control copy), how to run it locally (`Node.js 20.9 or later`, which is Next 16.5.0's own `engines` field, then `npm install` and `npm run dev`), a table of all seven scripts exactly as `package.json` spells them, how to play (Mode, Difficulty, editable Player names, New Game, the per-Mode Scoreboard in local storage, keyboard play, reduced motion), how to run the tests and why the engine is the only test seam, the three Vercel steps (push to GitHub, import, accept the defaults, deploy) with an explicit statement that there are no environment variables and nothing to configure, and a short "where things live" table.

Two claims were reworded after checking them against the repo rather than assuming: `npm run lint` runs `eslint` with no arguments, so the row says it lints the whole project rather than the three source directories; and the pre-ship commands are introduced as the checks that back a clean build, since `next build` runs TypeScript but not ESLint.

### The icon

`app/icon.svg` (771 bytes, `viewBox="0 0 32 32"`) replaces `app/favicon.ico` (15 KB, three raster sizes), which is deleted. It is flat vector geometry in the palette `app/globals.css` already defines: a `--space-deep` `#070b1a` rounded square, the `--hud-line` hairline at `#96c8ff` / 0.22, a 4×4 grid of hairlines at 0.45, a Rocket `#22d3ee` Winning line down the main diagonal and one Asteroid `#fb923c` Mark in the top-right Cell. No gradients, no external references, no text.

Next's `icon` file convention picks it up with no code change. The served page carries `<link rel="icon" href="/icon.svg?icon.457cg89_ydc_s.svg" sizes="any" type="image/svg+xml"/>`; `/icon.svg` answers `200 image/svg+xml`; `/favicon.ico` now answers 404; the production build lists `/icon.svg` as a static route. The file parses as well-formed XML. `find` over `app`, `components`, `lib` and `public` finds no `.ico`, `.png`, `.jpg`, `.gif`, `.webp`, `.avif` or `.bmp` left, and no code refers to one, so the spec's ban on raster images now holds across the repository.

### Verification actually run

| Command | Result |
| --- | --- |
| `npm ci` | 389 packages added, 390 audited, 0 vulnerabilities, about a minute. The tree was rebuilt from the lockfile and survived intact, so the `npm install` recovery was not needed. |
| `npm run build` | Next.js 16.5.0 (Turbopack), compiled in 1.0s, TypeScript clean, 4 static pages generated. Routes: `/`, `/_not-found`, `/icon.svg`. |
| `npm test` | 10 files, **156 tests passed**, 1.27s. |
| `npm run typecheck` | Clean. |
| `npm run lint`, `npx eslint app components lib` | Clean. |
| `npx next start -p 3199` + `curl` | `200`, 58,833 bytes of real game markup — see below. |

`npm ci` prints the peer-dependency warnings this tree has always printed: `eslint-plugin-react@7.37.5`, pulled in by `eslint-config-next@16.5.0`, asks for `eslint@^3 || … || ^9.7` and finds `eslint@10.16.0`, with `eslint@9.39.5` named as the conflicting peer. It installs, and ESLint runs clean afterwards; the warning is pre-existing and not this ticket's to fix.

**The served production build.** `curl http://localhost:3199/` returned:

- `<h1>Rocket vs Asteroid</h1>` and `<title>Rocket vs Asteroid</title>`;
- the turn indicator `Rocket to move · Starter: Rocket`, and the same wording inside the polite live region (`class="live-region" role="status">Rocket to move`);
- exactly **nine** `class="cell"` buttons inside `role="group" aria-label="Board"`, each with an accessible label: `Row 1, column 1, empty` through `Row 3, column 3, empty`;
- the Mode fieldset with legend `Mode` and options `Two Player` and `vs Computer`;
- the two editable name fields labelled `Rocket name` and `Asteroid name`, the `New Game` button, and the Scoreboard with `Draws` and `Reset scores`.

**The server was stopped properly, and none is left running.** `netstat -ano` showed `LISTENING 9648` on `0.0.0.0:3199` and `[::]:3199`; `taskkill //F //PID 9648` reported `SUCCESS`; afterwards no `LISTENING` entry remains on 3199, `tasklist` reports no `node.exe`, and a further `curl` cannot connect. The only rows left are client-side `TIME_WAIT` sockets, which is normal Windows behaviour after a closed connection.

### Left for the person shipping

Not possible here: no browser, no screen reader, no viewport and no Vercel deployment. The served build proves the game renders; it does not prove a person can play it. Boxes 4 and 5 stay unticked.

1. **Players take turns.** In Two Player Mode, place Marks alternately: the turn line, the live-region text and the Board's glow change Side after each Mark, and an occupied Cell refuses a second Mark.
2. **A Win or a Draw is announced.** Win a Round as Rocket (laser through the Winning line, a mission-control line, cyan) and as Asteroid (molten line, shockwave and debris, amber-orange). Fill all nine Cells for a Draw and confirm the "Signal lost" treatment and the dimmed Board. Include the case where the ninth Mark completes a line: that must be a Win, not a Draw.
3. **New Game starts over.** After a Win and after a Draw, the Board clears, the Scoreboard keeps its tally, and the Starter alternates next Round.
4. **360px wide**, in a browser's device mode or on a phone: nine Cells that can be tapped accurately, no horizontal scroll, and the Mode, Difficulty, name fields, New Game and Scoreboard all readable without zooming.
5. **Desktop:** the Board stays square and centred, and the space around it does not sprawl.
6. **The deployed site:** import the repository into Vercel, accept the defaults, deploy with no environment variables, and confirm `/icon.svg` is the tab icon and the Scoreboard tally survives a reload. The keyboard pass (ticket 09) and the reduced-motion, contrast pass (ticket 10) are also still owed by a person on the live site.

### Glossary check

Every user-facing string was enumerated and read against `GLOSSARY.md`: `metadata.title` and `description`, the `h1`, the round line and the live region, the two name-field labels, the Mode legend, options and hint, the Difficulty legend, options and hint, the Mode-switch confirmation, the Board and Cell labels, the result-message tag and all fifteen lines, the New Game button, and the Scoreboard labels. **No genuine mismatch, and no change to either the copy or the glossary.**

- Used exactly as the glossary defines them: Side ("Your Side", "two Sides"), Player ("Player names"), Computer ("vs Computer", "Computer plays Asteroid"), Board, Cell, Mode, Difficulty, Round, Starter, Win, Winning line, Draw and Draws, New Game.
- Friendlier wording, which the glossary itself allows and the spec asks for: a Cell is announced by its Player's name rather than the word Mark ("Row 1, column 2, Rocket"); only two of the five Draw lines say "Draw", the rest are "Signal lost"; the Scoreboard never prints its own name. None of these collides with a term the glossary reserves.
- Two borderline points, reported and deliberately left alone: the Mode option **"Two Player"** is a shade loose against the glossary's definition of a Player as "either a person or the Computer", since vs Computer Mode also has two Players — "Two people" would be exact, but it is not worth a copy rewrite on its own; and the engine's `Game`, `GameState` and `createGame` use "Game" for the aggregate of Round, Scoreboards, Starters and Mode, which appears under Round's _Avoid_ list, though it never means a Round and the glossary keeps "New Game" as the button's name. No renaming was started.

### Follow-up after the code review

Two defects found by the spec-axis review were fixed after the verification above, both outside this ticket's files but worth recording because they change what a person will see on the live site. The Round now carries its own Starter, so the status line keeps naming the Side that opened the Round on the Board instead of switching to the next Round's Starter the moment the Round is won. And the mission-control readout now picks its line once per Round: a redraw for an unrelated reason, such as a rename or a Reset scores, refreshes the names in the line without swapping the line itself. The suite is now 160 tests, `npm run build` still succeeds, and the served build was re-checked - nine Cells, `Rocket to move · Starter: Rocket`, and `/icon.svg` as the tab icon.

### Audit of the two open boxes

Both boxes are about the *deployed* site, and nothing has been deployed: `vercel` was never
installed or linked, and publishing is not something to do unasked. They stay open.

What can be done without a deployment is the substance behind the first box, so it was done against
the production build served locally, and it holds:

- **Players take turns.** One Mark: `Asteroid to move · Starter: Rocket`. A second: `Rocket to move`.
- **A Win or a Draw is announced.** A Rocket top-row Win leaves the live region reading `Rocket
  wins`, and a Draw leaves it reading `Draw`; in both cases the mission-control readout appears
  beneath the Board. The live region is `role="status"`, so it is spoken without stealing focus.
- **New Game starts over.** The Board empties to nine empty Cells, the status line names the Side to
  move, and the Starter alternates after a completed Round — Rocket in the first Round of a session,
  Asteroid in the second. Pressing New Game again on an unplayed Round leaves the Starter where it
  is, which is the Abandoned Round rule ticket 03 sets out: an unplayed Round hands nothing over.

So the first box is a deployment and three clicks away from being true; nothing in the game stands
in its way. The second is the same deployment with two browser widths, and both of those widths are
already measured for the local build at 360×640 and at 1440×900 in ticket 17.
