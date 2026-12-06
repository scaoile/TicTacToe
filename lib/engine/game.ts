import {
  CELL_COUNT,
  DEFAULT_DIFFICULTY,
  DEFAULT_MODE,
  DEFAULT_PLAYER_NAMES,
  DEFAULT_PLAYER_SIDE,
  MAX_PLAYER_NAME_LENGTH,
  type Board,
  type Difficulty,
  type Game,
  type Mode,
  type Outcome,
  type Round,
  type Scoreboards,
  type Scores,
  type Side,
  type Starters,
  type WinningLine,
} from "./types";

/** The eight lines of three Cells along which a Win is possible. */
const WINNING_LINES: readonly WinningLine[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const EMPTY_BOARD: Board = [null, null, null, null, null, null, null, null, null];

/** A Scoreboard with no Wins for either Side and no Draws. */
const ZERO_SCORES: Scores = { rocket: 0, asteroid: 0, draws: 0 };

/** The Starters a new Game begins with: Rocket opens the first Round in either Mode. */
const FIRST_STARTERS: Starters = { "two-player": "rocket", "vs-computer": "rocket" };

/**
 * Starts a fresh Round: an empty Board, no Marks placed and `starter` as the active Side.
 *
 * Rocket is the Starter when none is given, so the very first Round opens with Rocket.
 *
 * It is the Round on its own, without a Game around it: the engine starts a Game's Rounds with
 * this, while the person's New Game is `newGame`, over a Game.
 */
export function newRound(starter: Side = "rocket"): Round {
  return {
    board: EMPTY_BOARD,
    starter,
    activeSide: starter,
    outcome: { status: "in-progress" },
  };
}

/**
 * Starts a Game: a Round in the default Mode, a clean Scoreboard for each Mode, Rocket as
 * the Starter of each Mode, Rocket as the Side the person plays, the default Difficulty and
 * each Side's Player named after its Side.
 */
export function createGame(): Game {
  return {
    round: newRound(FIRST_STARTERS[DEFAULT_MODE]),
    mode: DEFAULT_MODE,
    playerSide: DEFAULT_PLAYER_SIDE,
    difficulty: DEFAULT_DIFFICULTY,
    playerNames: DEFAULT_PLAYER_NAMES,
    scoreboards: zeroScoreboards(),
    starters: FIRST_STARTERS,
  };
}

/**
 * Switches the Game to `mode`, which starts a new Round in that Mode.
 *
 * The Round in progress is an Abandoned Round: it counts for nothing on either Scoreboard
 * and changes no Starter, so neither Mode's tally nor its alternation is disturbed. The new
 * Round is opened by the new Mode's Starter. Switching to the Mode already being played
 * leaves the Game as it is.
 */
export function switchMode(game: Game, mode: Mode): Game {
  if (mode === game.mode) return game;

  return { ...game, mode, round: newRound(game.starters[mode]) };
}

/**
 * Whether switching to `mode` would abandon a Round that has been started, which is the
 * case only when the switch is to another Mode and at least one Mark is on the Board.
 *
 * The interface asks the person to confirm the switch when this is true, and switches
 * straight away when it is not.
 */
export function needsModeConfirmation(game: Game, mode: Mode): boolean {
  if (mode === game.mode) return false;

  return roundHasMarks(game);
}

/**
 * Whether choosing `side` would abandon a Round that has been started, which is the case only
 * in vs Computer Mode, when the Side is not the one being played and at least one Mark is on
 * the Board.
 *
 * The interface asks the person to confirm the switch when this is true, and switches straight
 * away when it is not: `chooseSide` is only reached once the person agrees, so a declined switch
 * leaves the Game exactly as it was.
 */
export function needsSideConfirmation(game: Game, side: Side): boolean {
  if (game.mode !== "vs-computer") return false;
  if (side === game.playerSide) return false;

  return roundHasMarks(game);
}

/**
 * Whether the Round has been started: at least one Mark is on the Board. It is the test both
 * switches share, since a Mode switch and a Side switch abandon a Round on the same condition:
 * one still on an empty Board costs the person nothing.
 */
function roundHasMarks(game: Game): boolean {
  return game.round.board.some((cell) => cell !== null);
}

/**
 * Chooses the Side the person plays; in vs Computer Mode the Computer takes the other Side.
 *
 * The Round in progress is an Abandoned Round, exactly as with a Mode switch: it counts for
 * nothing and changes no Starter. Choosing the Side already chosen leaves the Game as it is.
 */
export function chooseSide(game: Game, side: Side): Game {
  if (side === game.playerSide) return game;

  return { ...game, playerSide: side, round: newRound(game.starters[game.mode]) };
}

/**
 * Chooses how strongly the Computer plays, which applies only in vs Computer Mode.
 *
 * The Round in progress, both Scoreboards and both Starters are left alone: the Difficulty
 * only changes the Cells the Computer picks from here on, so a Round is never abandoned by
 * it and neither Mode's tally is split. Choosing the Difficulty already chosen leaves the
 * Game as it is.
 */
export function chooseDifficulty(game: Game, difficulty: Difficulty): Game {
  if (difficulty === game.difficulty) return game;

  return { ...game, difficulty };
}

/**
 * Renames the Player of a Side.
 *
 * Scores belong to the Side, so a rename touches neither Scoreboard, neither Starter, nor the
 * Round being played: fixing a typo never costs a tally. A name that comes back unchanged
 * leaves the Game as it is.
 */
export function renamePlayer(game: Game, side: Side, name: string): Game {
  const playerName = sanitisePlayerName(name, side);
  if (playerName === game.playerNames[side]) return game;

  return { ...game, playerNames: withKey(game.playerNames, side, playerName) };
}

/**
 * The name that is kept when `name` is given for the Player of `side`.
 *
 * It is tidied as it comes in: whitespace around it goes, a run of whitespace inside it
 * becomes one space, and anything past `MAX_PLAYER_NAME_LENGTH` is dropped. Tidying can leave
 * nothing behind, so a name that is empty once tidied falls back to the Side's default name —
 * a Player always has a name to be announced by.
 */
export function sanitisePlayerName(name: unknown, side: Side): string {
  const tidied = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
  if (tidied === "") return DEFAULT_PLAYER_NAMES[side];

  // Cutting at the limit can land on the space between two words, which is not worth keeping.
  return tidied.slice(0, MAX_PLAYER_NAME_LENGTH).trimEnd();
}

/**
 * Starts a fresh Round inside the Game: the New Game action.
 *
 * The Board is cleared and neither the Scoreboards nor the Starters are touched. The fresh
 * Round is opened by the played Mode's Starter, so abandoning a Round this way leaves the
 * first Mark where it was.
 */
export function newGame(game: Game): Game {
  return { ...game, round: newRound(game.starters[game.mode]) };
}

/**
 * Places the active Side's Mark in a Cell of the Round, tallying the Scoreboard and flipping
 * the Mode's Starter when the Mark completes the Round.
 *
 * A Mark in an occupied Cell, in a Cell that does not exist, or in any Cell once the Round has
 * ended is rejected: the Game is returned unchanged. A rejected Mark also leaves the Round as
 * it was, so a completed Round is tallied and its Starter flipped once only.
 */
export function placeMark(game: Game, cellIndex: number): Game {
  const round = placeRoundMark(game.round, cellIndex);
  if (round === game.round) return game;

  return {
    ...game,
    round,
    scoreboards: tally(game.scoreboards, game.mode, round.outcome),
    starters: flipStarter(game.starters, game.mode, round.outcome),
  };
}

/**
 * Clears one Mode's Scoreboard, leaving the Round, the Starters and the other Mode's
 * Scoreboard alone.
 */
export function resetScores(game: Game, mode: Mode): Game {
  return { ...game, scoreboards: withKey(game.scoreboards, mode, ZERO_SCORES) };
}

/** Whether the value is the index of one of the Cells on the Board. */
export function isCellIndex(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < CELL_COUNT;
}

/**
 * Places the active Side's Mark in a Cell of one Round, without any Scoreboard or Starter.
 *
 * This is the Round-level move the engine plays its searches out with. A Mark the person
 * places is `placeMark`, over a Game, which tallies and flips the Starter around this one.
 */
export function placeRoundMark(round: Round, cellIndex: number): Round {
  if (round.outcome.status !== "in-progress") return round;
  if (!isCellIndex(cellIndex)) return round;
  if (round.board[cellIndex] !== null) return round;

  const side = round.activeSide;
  const board = round.board.map((cell, index) => (index === cellIndex ? side : cell));

  return {
    board,
    starter: round.starter,
    activeSide: otherSide(side),
    outcome: findOutcome(board, side),
  };
}

/**
 * Adds a completed Round to the Scoreboard of the Mode being played: one Win for the
 * winning Side, or one Draw. A Round still in progress adds nothing.
 */
function tally(scoreboards: Scoreboards, mode: Mode, outcome: Outcome): Scoreboards {
  const scores = scoreboards[mode];

  switch (outcome.status) {
    case "win": {
      const won = withKey(scores, outcome.side, scores[outcome.side] + 1);
      return withKey(scoreboards, mode, won);
    }
    case "draw": {
      const drawn = withKey(scores, "draws", scores.draws + 1);
      return withKey(scoreboards, mode, drawn);
    }
    default:
      return scoreboards;
  }
}

/**
 * The Starters after a Round: the played Mode's Starter flips once the Round is completed,
 * so that the Side that went second opens the next Round. A Round still in progress, which
 * is what an Abandoned Round leaves behind, changes no Starter.
 */
function flipStarter(starters: Starters, mode: Mode, outcome: Outcome): Starters {
  if (outcome.status === "in-progress") return starters;

  return withKey(starters, mode, otherSide(starters[mode]));
}

/**
 * A copy of `fields` with one key given a new value, the rest left as they are.
 *
 * Every per-key write the engine makes has this shape: one Mode's Scoreboard or Starter, or one
 * Side's Player name.
 */
function withKey<Fields extends object, Key extends keyof Fields>(
  fields: Fields,
  key: Key,
  value: Fields[Key],
): Fields {
  return { ...fields, [key]: value };
}

/** The Side that is not the one given: the Side the Computer takes in vs Computer Mode. */
export function otherSide(side: Side): Side {
  return side === "rocket" ? "asteroid" : "rocket";
}

/**
 * The default Player name of a Side, as the interface writes it: Rocket or Asteroid.
 *
 * It is where a Player's name starts out, not a name the Side owns: a Side is the faction that
 * holds Marks and scores, while the Player is whoever controls it, so all this returns is the
 * label that Side's Player goes by until that Player renames themselves.
 */
export function sideName(side: Side): string {
  return DEFAULT_PLAYER_NAMES[side];
}

/** Clean Scoreboards, one per Mode. */
function zeroScoreboards(): Scoreboards {
  return { "two-player": ZERO_SCORES, "vs-computer": ZERO_SCORES };
}

/** The outcome of a Round in which `side` has just placed a Mark. */
function findOutcome(board: Board, side: Side): Outcome {
  const line = WINNING_LINES.find(([first, second, third]) =>
    board[first] === side && board[second] === side && board[third] === side,
  );
  if (line) return { status: "win", side, line };

  if (board.every((cell) => cell !== null)) return { status: "draw" };

  return { status: "in-progress" };
}
