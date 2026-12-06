# 18: Align the choice panels, and give the game a voice

**What to build:** The Mode panel's labels did not line up with the choices under them, and the game was silent. This ticket puts every row of a choice panel on one left edge, and adds sound effects and a bed of background music with a switch to silence them.

**Blocked by:** None

**Status:** ready-for-human

- [x] Every row of the Mode and Difficulty panels starts at the same left edge, at every width
- [x] A fieldset still carries its name for a screen reader, without the legend taking a line of its own
- [x] On a wide screen the rail has room for a label and its choices on one line, and every group's choices start at the same edge
- [x] The Result readout sets its tag above its sentence, so both start at the panel's edge
- [x] A Mark landing is heard, in the voice of the Side that placed it
- [x] A Win is heard as it settles, and a Draw as it settles, each once
- [x] Restoring a Round that was already settled plays nothing: a remembered result is not a reached one
- [x] New Game, the Mode, Side and Difficulty switches, and the sound control itself are heard
- [x] The sound switch turns everything off and on, and says which it is, in words and to a screen reader
- [x] The choice survives a reload, and is kept apart from the saved Game
- [x] Nothing is fetched or played until the person has touched the page
- [x] Every audio file is CC0, and where each came from is written down beside them
- [x] The whole game still fits one viewport at every size, in the emptiest and the busiest state
- [x] `npx tsc --noEmit`, `npx eslint app components lib` and `npx vitest run` are clean
- [ ] Listened to on a real device, with the mix judged by ear
- [ ] The sounds still start in Safari and on iOS, where the audio rules are stricter

## Comments

**Implementation report (ticket 18).**

### Why the labels were off

Each group of choices is a `fieldset` with a `legend`, and the panel centred each fieldset as a block. Two groups of different widths therefore had two different left edges — at 390px they began at 69 and 37 — and the hint under the second group began at the panel's own padding, a third edge again. Its own legend also took a line, because a fieldset draws its legend above the content whatever the display type.

The legend now names the group for a screen reader and is clipped out of the layout, and a span beside the choices shows the same word inline, so a group is one row:

```
MODE       ◉ Two Player   ○ vs Computer
YOUR SIDE  ◉ Rocket       ○ Asteroid
Computer plays Asteroid
```

The panels are left-aligned rather than centred, so every row starts at the panel's edge. On a screen 64rem or wider the rail is 24rem, which is room for a 4.75rem label column: there, all three groups' choices start at the same x as well. The Result readout stacks its tag above its sentence for the same reason.

This also paid for the last of the layout work: the two legends no longer take a line each, which is 40px back on a phone, and the densest state at 360 × 640 — vs Computer Mode, Difficulty panel and Result readout all showing — now fits without scrolling. Measured at 360×640, 375×667, 390×844, 768×1024, 1280×800, 1440×900 and 1920×1080: no overflow, no horizontal scroll, at every size.

### The sound

Six files, 124KB in total, all **CC0 1.0** (public domain) from the packs Kenney publishes, mirrored by the open game sfx index which records the licence of each file. They are listed with their origins in `public/audio/CREDITS.md`.

| Cue | File |
|---|---|
| Rocket places a Mark | `laser-small.ogg` |
| Asteroid places a Mark | `impact-mining.ogg` |
| A Round is won | `win-rise.ogg` |
| A Round is drawn | `draw-low.ogg` |
| New Game, a switch, the sound control | `ui-select.ogg` |
| Under all of it, looped | `space-engine-low.ogg` |

`components/useSound.ts` owns the audio: one `AudioContext`, one master gain, each file fetched once and decoded into a buffer, the bed looped through its own gain under everything else. It opens on the first thing the person does — a pointer press or a key — because browsers refuse to start audio before a gesture, and because opening a context a page never uses is rude to someone's speakers. A file that will not load is swallowed: a game without a noise is still a game.

Which cue to raise is the page's business, not the audio's. The Side to move is read before its Mark lands, so the Computer's Mark sounds in the Computer's voice; the outcome is watched with a ref, so a Win is heard once as it settles and never for the restore of a Round that was already settled when the page opened.

The switch is a toggle button beside New Game — one row rather than two, so it costs no height — saying "Sound on" or "Sound off" and carrying `aria-pressed`. The choice is kept under its own key, `rocket-vs-asteroid.sound`, rather than in the saved Game: whether a device makes a noise is a property of the device, not of the Round being played on it.

### What was checked, and how

In headless Chromium, by instrumenting `AudioContext`: one context is created on the first gesture and no sooner; two sources are already running before any Mark (the bed and the switch's click); after two Marks there are four, and the requests for `laser-small.ogg` and `impact-mining.ogg` appear; all six files serve `200 audio/ogg`; the switch reads "Sound on" → "Sound off", flips `aria-pressed`, writes `off` to storage and comes back `false` after a reload. No console errors.

### Still open

I cannot hear the result, so the last two boxes are for a person: whether the mix is right — the bed may want to sit lower — and whether Safari and iOS let the bed start as this does. Nothing in the engine or the tests changed: 220 tests still pass, and the sound has no test of its own because the Web Audio API cannot run under the runner this project uses; it was verified through the browser instead, which is the honest seam for it.
