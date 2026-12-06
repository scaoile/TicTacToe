# Rocket vs Asteroid

A sci-fi tic-tac-toe game. Two Sides, Rocket and Asteroid, compete for a line of three Cells on
a 3×3 Board floating in deep space, with the glow around the Board shifting to cyan or
amber-orange to show whose turn it is. A Win is celebrated in that Side's own idiom — a laser
through the Winning line for Rocket, a molten glow and a shockwave for Asteroid — and a Draw is
announced as a lost signal. The result messages are written in a dry, playful mission-control
voice.

Two people can take turns on one screen, or one person can play the Computer at Easy, Medium or
Hard. Every Mode keeps its own Scoreboard across Rounds, and it survives a reload.

## Run it locally

Node.js 20.9 or later — that is what Next.js 16 requires.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

The other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Serve the production build, after `npm run build` |
| `npm run lint` | ESLint over the whole project |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | The unit tests, once |
| `npm run test:watch` | The unit tests, re-run on every change |

## Playing

- **Mode** switches between Two Player and vs Computer. In vs Computer Mode you also pick the
  Side you play; the Computer takes the other one.
- **Difficulty** (Easy, Medium, Hard) sets how strongly the Computer plays. Easy overlooks its
  chances, Medium takes them, Hard gives none away.
- **Player names** are editable in place: click a name, type, then Enter or click away. Escape
  throws the typing away.
- **New Game** clears the Board and starts a fresh Round. It never touches the Scoreboard.
- **Scoreboard** keeps the Wins of each Side and the number of Draws for the Mode you are
  playing, and saves them in the browser's local storage, so they are still there after a
  reload. Reset scores clears the tally of the Mode you are in. With storage unavailable the
  game still runs, and simply stops remembering.
- **Keyboard**: Tab reaches the Board as one stop, the arrow keys move between Cells, Home and
  End jump to the first and last Cell, and Enter or Space places a Mark. The turn and the
  result are announced to screen readers through a polite live region.
- The system reduced-motion preference freezes the starfield and drops the non-essential
  animation; a Win or Draw is still shown through static highlighting and text.

## Tests

```bash
npm test
```

The rules live in one framework-independent engine in `lib/engine`, and that public interface is
the only test seam: every test file sits in the engine's folder beside the code it covers, and
reaches that code only through the barrel `lib/engine/index.ts`. The tests drive it through its
state transitions — turns, Wins and Draws, Starter alternation, abandoned Rounds, per-Mode
Scoreboards and Starters, renaming, Computer play at each Difficulty, the choice of result
message, and the parsing and saving of stored state — and assert on the resulting state. The one
part of the engine that is not pure is the storage adapter at its edge, which is handed the
storage it writes through and never throws: a read or a write that fails leaves the Game running
and simply stops remembering. No browser is involved.

Styling, animation, layout, keyboard play and screen-reader announcements sit outside that seam
and are checked by hand.

Before shipping, the three checks that back a clean build are worth a pass:

```bash
npm run typecheck
npm run lint
npm run build
```

## Deploy to Vercel

The app is a single static page with no backend, no database and no environment variables.

1. Push the repository to GitHub.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Accept the defaults. Vercel detects Next.js and fills in the build settings itself.
4. Deploy.

There is nothing else to configure: no environment variables, no build overrides, no services to
connect, and no configuration file to add. A push to the connected branch redeploys from then
on.

## Where things live

| Path | What it holds |
| --- | --- |
| `lib/engine/` | The game rules, plus the thin storage boundary at their edge. Reached only through the barrel. The only test seam. |
| `lib/engine/result-message.ts` | The mission-control lines and how one is chosen |
| `lib/engine/storage.ts` | The adapter that reads and writes the saved Game in local storage |
| `app/page.tsx` | The page: the engine calls, and the wiring of the components |
| `app/globals.css` | The palette, the HUD styling and every animation |
| `components/` | The Board, the Marks, the selectors, the Scoreboard, the starfield |
| `GLOSSARY.md` | The domain language: Side, Player, Cell, Round, Game, Win, Draw, Mode and the rest |
| `docs/SPEC.md` | The problem, the solution and the user stories |
