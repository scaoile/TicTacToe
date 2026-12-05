# 01: Playable tracer bullet

**What to build:** A new Next.js project in which two people can take turns placing Marks on a 3×3 Board, see a Win (with the Winning line highlighted) or a Draw announced, and press New Game to start over. The Board is plain and unstyled; the point is a complete, deployable path through the engine, the UI and the tests. The game engine owns all the rules and is the single test seam described in the spec.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The project is set up with Next.js (App Router), TypeScript and Tailwind CSS, with no UI component libraries, and is deployable to Vercel with zero configuration
- [ ] The Rocket and Asteroid Sides alternate turns automatically, and the active Side is always shown
- [ ] Placing a Mark in an occupied Cell, or any Cell after the Round has ended, is rejected
- [ ] All eight Winning lines are detected for both Sides, and the three Cells of the Winning line are highlighted
- [ ] A Draw is announced when all nine Cells are full with no Winning line
- [ ] A ninth Mark that completes a line is a Win, not a Draw
- [ ] New Game clears the Board and starts a fresh Round
- [ ] The engine is framework-independent and exposes state-transition operations; any randomness is supplied from outside
- [ ] Unit tests drive the engine only through its public interface and cover every Winning line, Draw, Win-over-Draw, and rejected moves
