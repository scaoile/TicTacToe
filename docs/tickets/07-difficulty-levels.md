# 07: Difficulty levels

**What to build:** In vs Computer Mode the person can pick Easy, Medium or Hard, so beginners can win and experts have a real challenge.

**Blocked by:** 06

**Status:** ready-for-agent

- [ ] A Difficulty selector with Easy, Medium and Hard is shown in vs Computer Mode only
- [ ] Easy mostly plays random legal moves
- [ ] Medium always takes an available winning move and always blocks an immediate loss, and otherwise plays randomly
- [ ] Hard plays perfectly, as in ticket 06
- [ ] The chosen Difficulty persists across reloads
- [ ] The Scoreboard remains a single tally per Mode regardless of Difficulty
- [ ] Tests, using injected randomness, cover that Easy always makes a legal move and that Medium always takes a win and always blocks
