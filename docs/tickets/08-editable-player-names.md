# 08: Editable Player names

**What to build:** Each Player's display name can be edited, and the names appear on the Scoreboard and in messages. Scores belong to the Side, so renaming never changes them.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] The default names are "Rocket" and "Asteroid"
- [ ] Each Player's name can be edited in place
- [ ] Edited names persist across reloads and fall back to the defaults if saved data is bad
- [ ] Renaming a Player leaves the Scoreboard unchanged
- [ ] Empty or overlong names are handled sensibly, by reverting to the default or limiting the length
- [ ] Tests cover renaming leaving the Scoreboard unchanged and the persistence fallback
