## Problem Statement

A candidate needs to ship a live tic-tac-toe game on Vercel that meets the minimum bar (two people take turns on a 3×3 Board, the result is announced as a Win or a Draw, and a New Game button starts over) while standing out through style and personality. A plain X-and-O board passes but is forgettable. The person wants a game that is pleasing to the eye, realistic and sci-fi, with fun touches and the optional Scoreboard, and that works on a phone as well as a desktop.

## Solution

**Rocket vs Asteroid**: a sci-fi tic-tac-toe game in which the two Sides, Rocket and Asteroid, compete for a Winning line on a holographic HUD-style Board floating in deep space.

Two people can take turns on one screen, or one person can play the Computer at Easy, Medium or Hard. Marks are detailed illustrations of a rocket and an asteroid. The background is a parallax starfield with a nebula and a distant planet, and the glow around the Board shifts to cyan or amber-orange to show whose turn it is. A Win is celebrated with a Side-specific effect (a laser and thrust burst for Rocket, a molten glow with a shockwave and debris for Asteroid), and a Draw is announced as a lost signal. The result messages use a dry, playful mission-control voice. A persistent Scoreboard for each Mode tracks Wins and Draws, and New Game clears the Board without touching it.

## User Stories

1. As a player, I want to place my Mark in an empty Cell on a 3×3 Board, so that I can take my turn.
2. As a player, I want the two Sides to alternate turns automatically, so that I never have to track whose turn it is.
3. As a player, I want a Cell that already holds a Mark to refuse a second Mark, so that I can't overwrite my opponent's move.
4. As a player, I want the game to tell me which Side's turn it is at all times, so that I always know who should move.
5. As a player, I want the game to detect a Winning line across a row, column or diagonal, so that the result is decided correctly.
6. As a player, I want the three Cells of the Winning line to be visibly highlighted, so that I can see how the Round was won.
7. As a player, I want the game to announce a Draw when all nine Cells are filled and nobody has a Winning line, so that I know the Round is over.
8. As a player, I want a Win to take precedence over a Draw if the ninth Mark completes a line, so that the last move is judged fairly.
9. As a player, I want the Board to stop accepting Marks once the Round is over, so that I can't change the result by accident.
10. As a player, I want a New Game button that clears the Board and starts a fresh Round, so that I can play again.
11. As a player, I want New Game to leave the Scoreboard untouched, so that my tally isn't lost when I replay.
12. As a player, I want a Rocket Win to draw a laser through the Winning line with a thrust burst, so that victory feels rewarding.
13. As a player, I want an Asteroid Win to make the Winning line glow molten with a shockwave and debris, so that the two Sides feel different.
14. As a player, I want a Draw to dim the Board and show a "Signal lost" style message, so that a draw feels like its own outcome rather than a missing win.
15. As a player, I want the result message to be chosen randomly from several dry, playful mission-control lines, so that the game stays fun across many Rounds.
16. As a player, I want the Board's glow and the interface accents to switch between cyan and amber-orange according to the active Side, so that I can tell whose turn it is at a glance.
17. As a player, I want a ghost preview of my Mark when I hover over an empty Cell, so that I can see what my move will look like before committing.
18. As a player, I want my Mark to animate into its Cell when placed, so that each move feels responsive.
19. As a player, I want the Rocket Mark to have a flickering engine flame and the Asteroid Mark to tumble slowly, so that the Board feels alive.
20. As a player, I want a realistic starfield with parallax movement behind the Board, so that the game feels like it's set in space.
21. As a player, I want the Board to look like a holographic HUD panel, so that the whole game feels cohesive and sci-fi.
22. As a player, I want a Scoreboard showing each Side's Wins and the number of Draws, so that I can see who is ahead over several Rounds.
23. As a player, I want the Scoreboard to survive a page reload, so that my streak isn't lost when I refresh or come back later.
24. As a player, I want a separate "Reset scores" button, so that I can wipe the tally deliberately without clearing the Board.
25. As a player, I want the Starter to alternate after each completed Round, so that going first is fair over time.
26. As a player, I want the game to tell me which Side starts the Round, so that I'm never confused about why I'm going first or second.
27. As a player, I want an Abandoned Round to count for nothing on the Scoreboard, so that quitting mid-Round isn't treated as a result.
28. As a player, I want an Abandoned Round not to change the Starter, so that nobody can escape a losing position by pressing New Game.
29. As a player, I want to choose between Two Player and vs Computer Mode, so that I can play with a friend or alone.
30. As a player in vs Computer Mode, I want to choose which Side I play, so that I can play as the one I prefer.
31. As a player in vs Computer Mode, I want the Computer to take the other Side automatically, so that I don't have to set it up.
32. As a player in vs Computer Mode, I want to choose a Difficulty of Easy, Medium or Hard, so that the challenge fits my skill.
33. As a beginner, I want Easy to be mostly random, so that I can actually win and learn the game.
34. As a casual player, I want Medium to take a winning move and block an opponent's winning move but otherwise play randomly, so that it feels like a real but beatable opponent.
35. As an experienced player, I want Hard to play perfectly, so that I get a real challenge where my best result is a Draw.
36. As a player in vs Computer Mode, I want the Computer to pause for about half a second before moving, so that it feels like it is thinking rather than responding instantly.
37. As a player in vs Computer Mode, I want my clicks on the Board to be ignored while the Computer is thinking, so that I can't place a Mark on its turn.
38. As a player, I want the Starter to alternate in vs Computer Mode too, so that the Computer doesn't always go first or second.
39. As a player, I want each Mode to keep its own Scoreboard, so that human-versus-human results aren't mixed with results against the Computer.
40. As a player, I want the Starter's alternation to be tracked separately for each Mode, so that switching Modes doesn't disturb either one's sequence.
41. As a player, I want the Scoreboard to be independent of Difficulty, so that I have a single tally for vs Computer.
42. As a player, I want switching Mode to start a new Round, so that I never carry a half-finished Round into a different kind of match.
43. As a player, I want a confirmation before a Mode switch only when Marks are already on the Board, so that I don't lose a Round by accident but am not nagged on an empty Board.
44. As a player, I want to edit each Player's display name, so that the Scoreboard and messages feel personal.
45. As a player, I want edited names to persist across reloads, so that I don't have to retype them.
46. As a player, I want renaming a Player not to reset the Scoreboard, so that fixing a typo doesn't erase my progress.
47. As a player, I want the default names to be "Rocket" and "Asteroid", so that the game is playable immediately without setup.
48. As a first-time player, I want Rocket to be the Starter of the very first Round, so that the game's behaviour is predictable.
49. As a player, I want the game to fall back to a clean zeroed Scoreboard if saved data is corrupted or storage is unavailable, so that the game never crashes because of stale data.
50. As a mobile player, I want the layout to work from 360px wide upwards, so that I can play comfortably on a phone.
51. As a mobile player, I want Cells large enough to tap accurately, so that I don't place Marks in the wrong Cell.
52. As a desktop player, I want the layout to use the larger screen sensibly, so that the Board and Scoreboard feel balanced rather than stretched.
53. As a keyboard user, I want to move between Cells with the arrow keys and place a Mark with Enter or Space, so that I can play without a mouse.
54. As a screen reader user, I want each Cell announced with its row, column and state (for example "Row 1, column 2, empty"), so that I can understand the Board.
55. As a screen reader user, I want a live status announcement of whose turn it is and of the result, so that I don't miss changes in the game.
56. As a player with low vision, I want text and key shapes to keep sufficient contrast against the dark space background, so that I can read everything.
57. As a player who is sensitive to motion, I want animations and the starfield movement to be reduced or frozen when my system asks for reduced motion, so that the game is comfortable to look at.
58. As a reviewer, I want the game to meet the three core requirements on the live site (take turns, announce Win or Draw, New Game), so that the submission clearly passes.
59. As a reviewer, I want the live deployment to load fast with no external dependencies beyond the framework, so that nothing breaks during evaluation.
60. As the candidate, I want a README that explains how to deploy to Vercel, so that I can ship it with minimal friction.

## Implementation Decisions

- **Stack**: Next.js (App Router) with TypeScript and Tailwind CSS, a single page at the root, deployable to Vercel with zero configuration. No UI component libraries. Animations (including particle effects) use CSS keyframes and, for the starfield, a small self-written canvas animation. Fonts come from the framework's built-in font loader: Orbitron for headings and Rajdhani for body text.
- **Visual assets**: The Rocket and Asteroid Marks, the planet, nebula, HUD panel framing and effect elements are authored in-house as inline vector graphics and CSS. No raster images, no audio assets, no sound effects in this version.
- **Domain language**: The glossary in `GLOSSARY.md` is authoritative: Side, Player, Computer, Mark, Board, Cell, Round, Starter, Win, Winning line, Draw, Mode, Difficulty, Abandoned Round, Scoreboard and New Game. User-facing copy may use friendlier wording, but code and documentation use these terms.
- **Game engine module**: All rules live in one pure, framework-independent module that has no knowledge of the UI. It owns the following behaviour:
  - Board state, the active Side, and the Round outcome (in progress, Win with Winning line, or Draw).
  - Win detection across the eight possible lines, with Win taking precedence over Draw on the ninth Mark.
  - Rejecting a Mark placed in an occupied Cell or after the Round has ended.
  - Starter selection and alternation, applied only when a Round is completed and tracked per Mode.
  - Abandoned Round handling: no Scoreboard change and no change to the Starter.
  - Mode switching, which starts a new Round.
  - A Scoreboard per Mode that attributes Wins to Sides and counts Draws, independent of Difficulty and of Player names.
  - Computer move selection at three Difficulties: Easy (mostly random), Medium (takes a win, blocks a loss, otherwise random) and Hard (perfect play).
  - Serialisation and tolerant parsing of persisted state, so corrupted or missing data yields clean defaults.
- **Randomness**: Any randomness (Easy and Medium move choice, tie-breaking, result message selection) is supplied to the engine from outside so that behaviour can be made deterministic in tests.
- **State model**: The engine exposes state-transition operations for placing a Mark, starting a New Game, switching Mode, choosing a Side and Difficulty for vs Computer, renaming a Player, resetting a Mode's Scoreboard, and requesting the Computer's move. The UI is a thin layer that calls these operations and renders the resulting state.
- **Persistence**: The Scoreboards, Player names, per-Mode Starter alternation state, and the chosen Mode, Side and Difficulty are saved in the browser's local storage and restored on load. A failure to read, parse or write storage must never break the game; it falls back to defaults.
- **Computer turn timing**: The Computer waits roughly 500 ms before moving, and the Board ignores input from the person during that time.
- **Defaults**: Player names are "Rocket" and "Asteroid"; the very first Round's Starter is Rocket; default Mode is Two Player.
- **Mode switch behaviour**: Switching Mode discards the Round in progress and starts a new one. A confirmation is shown only if at least one Mark is on the Board. Choosing the other Side in vs Computer Mode does the same, since the Round is played by the Side the person picked: it is discarded and a new one started, with the same confirmation only if at least one Mark is on the Board.
- **Interaction design**:
  - Hovering an empty Cell shows a ghost of the active Side's Mark.
  - Placement animates the Mark into the Cell.
  - The active Side tints the Board glow and accents: cyan for Rocket, amber-orange for Asteroid.
  - A Win triggers the Side-specific effect and highlights the Winning line; a Draw dims the Board with the "Signal lost" treatment.
  - Result messages are selected randomly from a set per outcome and written in a dry, playful mission-control voice.
- **Accessibility**: Fully keyboard-playable (arrow keys to move between Cells, Enter or Space to place), each Cell has an accessible label with row, column and state, a live region announces turns and results, text meets contrast requirements, and the reduced-motion preference freezes the starfield and removes non-essential animation.
- **Responsive design**: Mobile-first from 360px wide, with touch targets large enough for accurate tapping, scaling up to a balanced desktop layout.
- **Architectural decisions**: No ADRs are recorded, since none of these decisions is hard to reverse.

## Testing Decisions

- **Seam**: There is exactly one test seam: the public interface of the game engine module. It is the highest point at which all rules, Starter alternation, Scoreboard behaviour, Computer play and persistence parsing can be exercised without a browser. The UI is deliberately kept too thin to need its own automated tests.
- **What makes a good test**: Tests drive the engine only through its public state-transition operations and assert on the resulting state (Board, active Side, outcome, Winning line, Scoreboards, Starter). They do not inspect internal helpers or the order in which internal functions run, so the internals can be refactored freely.
- **Behaviours to cover**:
  - Every Winning line, for each Side.
  - A Draw, and a ninth Mark that completes a line being a Win rather than a Draw.
  - Rejected moves: an occupied Cell, and any move after the Round has ended.
  - Starter alternation after a Win and after a Draw, and no alternation after an Abandoned Round.
  - Separate Scoreboards and separate Starter tracking per Mode.
  - Mode switching starting a new Round and reporting whether a confirmation is needed.
  - Renaming a Player leaving the Scoreboard unchanged.
  - Reset scores affecting only one Mode's Scoreboard.
  - Hard never losing, verified across all of the opponent's possible replies from the starting position; Medium always taking an available win and always blocking an immediate loss; Easy always making a legal move.
  - Persisted-state parsing: valid data round-trips, and corrupted, partial or missing data yields clean defaults without throwing.
- **Prior art**: None. This is a greenfield project, so there are no existing tests to follow. The tests should use the framework-agnostic unit-test approach that works with the chosen toolchain.
- **Manual verification**: Visual styling, animation, responsive layout, keyboard play and screen reader announcements are verified by hand on the deployed site, since they fall outside the engine seam.

## Out of Scope

- Online or remote multiplayer, accounts, and any backend.
- Sound effects and music.
- Board sizes other than 3×3, or win conditions other than three in a row.
- Per-Difficulty Scoreboards.
- Per-pair-of-names Scoreboards.
- Third-party UI or animation libraries.
- Raster images, GIFs and generated art.
- Automated UI or end-to-end tests.
- Localisation into other languages.

## Further Notes

- The brief's three pass criteria are core to this spec (take turns, announce Win or Draw, New Game). Everything else is style and optional bonus.
- The term "game" in the original brief is split here: the word **Round** is used for one play-through, and **New Game** remains the name of the button for continuity with the brief.
- Network access was unavailable when this spec was written, so a dependency install and a production build could not be run. A `npm run build` and a manual pass on the live site should happen before submission.
- Deployment: push the repository to GitHub, import it into Vercel, and accept the defaults.
