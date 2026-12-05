# 05: Win and Draw celebrations with mission-control copy

**What to build:** Each possible outcome of a Round gets its own effect and its own voice. A Rocket Win, an Asteroid Win and a Draw all look and read differently, with dry, playful mission-control messages chosen at random.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] A Rocket Win draws a laser through the Winning line and fires a thrust particle burst
- [ ] An Asteroid Win makes the Winning line glow molten and fires a shockwave and debris burst
- [ ] A Draw dims the Board and shows a "Signal lost" style treatment
- [ ] Each outcome has several result messages in a dry, playful mission-control voice, and one is chosen at random each time
- [ ] The random choice is supplied from outside so it can be made deterministic in tests
- [ ] Effects are built from CSS keyframes and in-house vector or canvas elements, with no extra dependencies
- [ ] The effects do not block starting a New Game
