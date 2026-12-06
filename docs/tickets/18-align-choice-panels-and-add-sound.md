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
- [x] A browser that cannot play the game's audio still plays the game, with no error and no dead control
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

### Audit of the open boxes

Run later against the production build in three engines: Chromium, Firefox 159 and WebKit 27.2.
The second of the two open boxes turned out not to be unproven but **wrong**, and finding that
turned up a defect worth more than the box.

**Safari cannot play these files.** WebKit reports
`canPlayType('audio/ogg; codecs="vorbis"')` as `""` — it does not decode Vorbis at all (MP3 comes
back `"probably"`). Every one of the six files is Ogg Vorbis, so on Safari and on iOS the game makes
no sound, the background bed included. The box stays open; it now has a known cause instead of a
suspicion, and two ways to close it:

1. Ship MP3 alongside the Ogg and choose at load time by `canPlayType`, keeping Ogg for the browsers
   that decode it cleanly and looping the MP3 only where there is no choice. Needs a transcoder —
   there is no `ffmpeg` on this machine, and the CC0 index carries Ogg only, so nothing can be
   converted here without installing one.
2. Swap the six files for CC0 sounds that already ship as MP3. Cheaper, but the sounds were chosen
   for this game and replacing them is a listening decision, not a conversion.

**A defect found while asking.** The first engine check showed the game could not place a mark at
all in WebKit: `ReferenceError: Can't find variable: AudioContext`, thrown on every interaction.
`handlePlaceMark` raised its cue *before* calling `setGame`, and opening the soundscape threw, so
the move never landed. Any browser without Web Audio — or with it refused — was unplayable, and that
is a fault this ticket introduced.

Fixed in `components/useSound.ts`: `canPlayGameAudio()` asks for Web Audio and for a decodable
format before anything is opened; `open()` returns `null` rather than throwing, and stops trying;
`play()` is wrapped so a sound can never stand between a person and a move; and the page renders no
sound switch at all where there is no sound to switch. Re-checked in all three engines: Chromium and
Firefox place a mark, fetch their two files and keep the switch; WebKit places a mark, fetches no
audio, shows no switch, and logs nothing. The game is playable everywhere and silent only where it
must be.

**What is still open.** The listening box, and the format question above. Everything else in this
ticket is now checked against an engine rather than asserted. 220 tests, `tsc`, `eslint` and
`npm run build` are all clean after the fix.

