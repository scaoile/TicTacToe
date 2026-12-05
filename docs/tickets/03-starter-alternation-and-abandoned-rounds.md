# 03: Starter alternation and Abandoned Rounds

**What to build:** Rocket starts the very first Round, and the Starter alternates after every completed Round. The UI tells the players which Side starts. Pressing New Game in the middle of a Round is an Abandoned Round: it counts for nothing and does not change the Starter.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Rocket is the Starter of the first Round
- [ ] The Starter alternates after a Win and after a Draw
- [ ] An Abandoned Round does not alter the Scoreboard or the Starter
- [ ] The UI states which Side starts the current Round
- [ ] The Starter state is tracked separately per Mode and persisted with the same tolerance for bad data as the Scoreboard
- [ ] Tests cover alternation after Win and Draw, no alternation after an Abandoned Round, and per-Mode independence
