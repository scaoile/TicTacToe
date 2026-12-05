# 02: Persistent Scoreboard

**What to build:** A Scoreboard that tallies Wins per Side and Draws after each completed Round, survives page reloads, and can be cleared with its own "Reset scores" button. It is keyed per Mode from the start, even though only Two Player Mode exists at this point.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A completed Round adds one Win to the winning Side or one to the Draw count
- [ ] New Game leaves the Scoreboard untouched
- [ ] The Scoreboard is restored after a reload
- [ ] "Reset scores" clears only the current Mode's Scoreboard and does not touch the Board
- [ ] Corrupted, partial or missing saved data falls back to a clean zeroed Scoreboard without throwing
- [ ] A failure to read or write browser storage never breaks the game
- [ ] Tests cover tallying, per-Mode separation, reset, serialisation round-trip, and tolerant parsing of bad data
