# 05: Win and Draw celebrations with mission-control copy

**What to build:** Each possible outcome of a Round gets its own effect and its own voice. A Rocket Win, an Asteroid Win and a Draw all look and read differently, with dry, playful mission-control messages chosen at random.

**Blocked by:** 04

**Status:** ready-for-agent

- [x] A Rocket Win draws a laser through the Winning line and fires a thrust particle burst
- [x] An Asteroid Win makes the Winning line glow molten and fires a shockwave and debris burst
- [x] A Draw dims the Board and shows a "Signal lost" style treatment
- [x] Each outcome has several result messages in a dry, playful mission-control voice, and one is chosen at random each time
- [x] The random choice is supplied from outside so it can be made deterministic in tests
- [x] Effects are built from CSS keyframes and in-house vector or canvas elements, with no extra dependencies
- [x] The effects do not block starting a New Game

## Comments

**Implementation report (ticket 05).**

Files created: `lib/result-message.ts`, `lib/result-message.test.ts`, `components/ResultMessage.tsx`. Files changed: `components/Board.tsx`, `app/globals.css`. `app/page.tsx` was not touched, so `ResultMessage` is ready to wire but not yet rendered. No dependency, no raster image and no third-party animation library was added.

**Public interface for later tickets**

- `lib/result-message.ts`:
  - `resultMessage(outcome: SettledOutcome, random: RandomSource): string` — one of that outcome's own lines, chosen with the randomness the caller hands in, and the only randomness involved. The same outcome and the same randomness always give the same line, and a source returning `1` still lands on the last line rather than off the end.
  - `resultKind(outcome: SettledOutcome): ResultKind` — `"rocket-win" | "asteroid-win" | "draw"`.
  - `RESULT_MESSAGES: Readonly<Record<ResultKind, readonly string[]>>` — five lines per outcome; every Draw line carries the "Signal lost" flavour, and no line is shared between outcomes.
  - Types `RandomSource = () => number`, `SettledOutcome = Exclude<Outcome, { status: "in-progress" }>` and `ResultKind`.
- `components/ResultMessage.tsx`: `ResultMessage({ outcome, random = Math.random })`, where `outcome` is a `SettledOutcome` and `random` is an optional `RandomSource`. It renders `<p class="result-message" data-result={resultKind(outcome)}>` holding `.result-message__tag` ("Mission control") and `.result-message__line`. To wire it, gate on the status so the type narrows: `{round.outcome.status !== "in-progress" && <ResultMessage outcome={round.outcome} />}`. The accent is CSS, from `data-result`: `rocket-win` cyan, `asteroid-win` amber-orange, `draw` dim ink with a failing beacon. It is plain visible text, not a second live region, so the result is announced once, by `LiveRegion`.
- `Board` keeps its props, its root `data-active-side` and `data-locked`, every Cell's `data-cell` and `data-winning`, the accessible labels, the roving tabindex and the locked behaviour unchanged.

**The effects and how they are keyed**

- Both Win layers are one inline SVG, `.board__celebration.board__celebration--{side}`, absolutely filling the grid area inside `.board__grid` so it needs no extra wrapper or prop. `aria-hidden="true"`, `pointer-events: none`, and no new data attributes. Geometry comes from the Winning line: a flat beam is laid out in a 100×100 box and the group is turned onto the line, so rows rotate 0°, columns 90° and the two diagonals ±45°, with the beam overshooting the outer two Cells.
- Rocket Win: `.laser__halo` and `.laser__beam` strike the line (`laser-draw` one-shot, `laser-flare` a slow pulse), and `.laser__burst` fires eight `.laser__particle` puffs (`thrust-up` / `thrust-down`, staggered by an inline `animation-delay`), thrown clear of the beam.
- Asteroid Win: the Winning line itself runs molten through `.board[data-active-side="asteroid"] .cell[data-winning="true"]` (`molten-line`), keyed off the attribute the Board already publishes, so the molten glow costs no markup; the layer adds `.asteroid__shockwave` (`shockwave-ring`) and eight `.asteroid__debris` chunks (`debris-up` / `debris-down`).
- Draw: `main[data-outcome="draw"]` dims `.board`, desaturates and darkens `.board__grid` so the Marks grey out, fades `.board__corner`, and lays a tearing `.board::after` over the scanlines (`signal-lost`). It is keyed on the attribute `app/page.tsx` already sets, so no script takes part.
- New motion tokens beside the existing ones: `--motion-beam` 640ms, `--motion-burst` 900ms, `--motion-shockwave` 820ms, `--motion-debris` 1150ms, `--motion-molten` 2400ms, `--motion-signal` 2200ms. All the new animations are declared in `app/globals.css` under the named keyframes `laser-draw`, `laser-flare`, `thrust-up`, `thrust-down`, `molten-line`, `shockwave-ring`, `debris-up`, `debris-down`, `signal-lost`, `result-beacon` and `result-beacon-lost`, so ticket 10 can freeze them all in that one place. The burst layers are one-shot and simply finish invisible; the molten pulse and the signal tear repeat.
- Nothing in the celebration takes pointer events or a tab stop, and New Game sits outside the Board, so the game stays one click away while any of this runs.

**Verification.** `npx vitest run` 109/109 across 8 files, of which `lib/result-message.test.ts` is 8 new tests (every outcome returns one of its own lines, the choice follows the injected randomness, the top of the range still lands on a line, every line is reachable, identical input and randomness give identical output, and the Draw lines carry the lost signal). `npx eslint` is clean on the four source files. The stylesheet compiles through the installed Tailwind v4 compiler with the new rules and keyframes emitted. `npx tsc --noEmit` is clean on every file this ticket touches; the only remaining errors in the repo are in `lib/engine/computer.test.ts`, which another ticket is editing.

**Left unwired.** `ResultMessage` is not rendered yet: wiring it into `app/page.tsx` belongs to the orchestrator. Left to check by hand on the live site: the laser angle and thrust spread on each of the eight Winning lines, the shockwave and debris of an Asteroid Win, the dimming and tear of a Draw, and the reduced-motion freeze of the new keyframes, which is ticket 10's remaining half.
