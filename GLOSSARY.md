# Rocket vs Asteroid

A sci-fi tic-tac-toe game in which two Sides, Rocket and Asteroid, compete for a line of three on a 3×3 Board. It exists as a polished, personality-driven take on the classic game.

## Language

**Side**:
One of the two opposing factions in a Round: Rocket or Asteroid. A Side owns its Mark, its colour accent and its tally on the Scoreboard.
_Avoid_: Team, symbol, piece, X/O

**Player**:
Whoever is controlling a Side in a Round, either a person or the Computer. A Player has a display name; the Side is what scores are attributed to.
_Avoid_: User, participant

**Computer**:
A Player controlled by the game rather than a person.
_Avoid_: AI, bot, CPU

**Mark**:
The illustration shown in a Cell to indicate which Side claimed it.
_Avoid_: Token, icon, X, O

**Board**:
The 3×3 grid of Cells on which a Round is played.
_Avoid_: Grid, field

**Cell**:
One of the nine positions on the Board; it is either empty or holds exactly one Mark.
_Avoid_: Square, tile, box

**Round**:
One play-through from an empty Board until a Win or a Draw.
_Avoid_: Game, match

**Game**:
Everything a person is playing: the Round in progress, each Mode's Scoreboard and Starter, the Mode, the Side the person plays, the Difficulty and the Player names. A Game outlives its Rounds — New Game starts a fresh Round in the same Game, and a Mode switch abandons the Round while keeping the Game.
_Avoid_: Session, match, save

**Starter**:
The Side that places the first Mark in a Round. The Starter alternates after each completed Round.
_Avoid_: First player

**Win**:
The outcome of a Round in which one Side holds three Cells along a Winning line. A Win takes precedence over a Draw if the ninth Mark completes a line.

**Winning line**:
The row, column or diagonal of three Cells held by the same Side that ends a Round.

**Draw**:
The outcome of a Round in which all nine Cells are filled and no Side has a Winning line.
_Avoid_: Tie, stalemate

**Mode**:
Whether a Round is played between two people or between a person and the Computer.
_Avoid_: Game type

**Difficulty**:
How strongly the Computer plays: Easy, Medium or Hard. Only applies in the vs Computer Mode.
_Avoid_: Level, skill

**Abandoned Round**:
A Round ended by New Game or a Mode switch before a Win or Draw. It counts for nothing on the Scoreboard and does not change the Starter.
_Avoid_: Forfeit, cancelled round

**Scoreboard**:
The persistent tally of Wins per Side and Draws across Rounds. Each Mode keeps its own Scoreboard, independent of Difficulty.
_Avoid_: Leaderboard, stats

**New Game**:
The action that clears the Board and begins a fresh Round without touching the Scoreboard.
_Avoid_: Reset, restart
