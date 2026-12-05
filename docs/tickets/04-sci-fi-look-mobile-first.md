# 04: Sci-fi look, mobile-first

**What to build:** The game takes on its realistic Rocket vs Asteroid identity: a deep-space background, a holographic HUD Board, detailed illustrated Marks, and a glow that tells you whose turn it is. The layout is designed for phones first and scales up to desktop.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Orbitron is used for headings and Rajdhani for body text, loaded through the framework's built-in font loader
- [ ] The background has a parallax starfield, a faint nebula and a distant planet
- [ ] The Board looks like a holographic HUD panel (thin glowing borders, scanline texture, corner brackets)
- [ ] The Rocket Mark is a detailed vector illustration with metallic shading and a flickering engine flame
- [ ] The Asteroid Mark is a detailed, cratered vector illustration with rim lighting and a slow tumble
- [ ] The Board glow and interface accents are cyan for Rocket and amber-orange for Asteroid, following the active Side
- [ ] Hovering an empty Cell shows a ghost of the active Side's Mark
- [ ] Placing a Mark animates it into its Cell
- [ ] The layout works from 360px wide upwards with Cells large enough to tap accurately, and uses wider screens in a balanced way
- [ ] No raster images and no third-party UI or animation libraries are used
