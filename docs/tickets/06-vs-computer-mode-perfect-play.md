# 06: vs Computer Mode with perfect play

**What to build:** A person can switch between Two Player and vs Computer Mode, choose a Side, and play against a Computer that plays perfectly. Each Mode keeps its own Scoreboard and its own Starter tracking.

**Blocked by:** 02, 03

**Status:** ready-for-agent

- [ ] A Mode switch is available, and the default Mode is Two Player
- [ ] Switching Mode discards the Round in progress and starts a new Round
- [ ] A confirmation is shown before a Mode switch only when at least one Mark is on the Board
- [ ] In vs Computer Mode the person chooses a Side and the Computer takes the other
- [ ] The Computer waits about 500 ms before moving, and the Board ignores the person's input during that time
- [ ] The Computer never loses, verified across all of the opponent's possible replies from the starting position
- [ ] Each Mode has its own Scoreboard and its own Starter alternation, and switching Modes disturbs neither
- [ ] The Starter alternates in vs Computer Mode too, including when the Computer starts
- [ ] Tests cover Mode switching, confirmation need, per-Mode independence, and the Computer never losing
