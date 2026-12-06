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
  type GameState,
  type Mode,
  type Outcome,
  type PlayerNames,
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
 */
export function newRound(starter: Side = "rocket"): GameState {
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

  return { ...game, playerNames: withPlayerName(game.playerNames, side, playerName) };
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
 * Starts a fresh Round.
 *
 * Called with a Game, it is the New Game action: the Board is cleared and neither the
 * Scoreboards nor the Starters are touched. The fresh Round is opened by the Mode's Starter,
 * so abandoning a Round this way leaves the first Mark where it was.
 */
export function newGame(): GameState;
export function newGame(game: Game): Game;
export function newGame(game?: Game): GameState | Game {
  if (game === undefined) return newRound();

  return { ...game, round: newRound(game.starters[game.mode]) };
}

/**
 * Places the active Side's Mark in a Cell of the Round.
 *
 * A Mark in an occupied Cell, in a Cell that does not exist, or in any Cell once the
 * Round has ended is rejected: the state is returned unchanged.
 */
export function placeMark(state: GameState, cellIndex: number): GameState;
/**
 * Places a Mark in the Round of a Game, tallying the Scoreboard and flipping the Mode's
 * Starter when the Mark completes the Round.
 */
export function placeMark(game: Game, cellIndex: number): Game;
export function placeMark(target: GameState | Game, cellIndex: number): GameState | Game {
  if (!isGame(target)) return placeRoundMark(target, cellIndex);

  const round = placeRoundMark(target.round, cellIndex);
  // A rejected Mark leaves the Round as it was, so a completed Round is tallied and its
  // Starter flipped once only.
  if (round === target.round) return target;

  return {
    ...target,
    round,
    scoreboards: tally(target.scoreboards, target.mode, round.outcome),
    starters: flipStarter(target.starters, target.mode, round.outcome),
  };
}

/**
 * Clears one Mode's Scoreboard, leaving the Round, the Starters and the other Mode's
 * Scoreboard alone.
 */
export function resetScores(game: Game, mode: Mode): Game {
  return { ...game, scoreboards: withScores(game.scoreboards, mode, ZERO_SCORES) };
}

/** Whether the value is the index of one of the Cells on the Board. */
export function isCellIndex(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < CELL_COUNT;
}

/** Places a Mark in the Round, without any Scoreboard. */
function placeRoundMark(state: GameState, cellIndex: number): GameState {
  if (state.outcome.status !== "in-progress") return state;
  if (!isCellIndex(cellIndex)) return state;
  if (state.board[cellIndex] !== null) return state;

  const side = state.activeSide;
  const board = state.board.map((cell, index) => (index === cellIndex ? side : cell));

  return {
    board,
    starter: state.starter,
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
      const won: Scores =
        outcome.side === "rocket"
          ? { ...scores, rocket: scores.rocket + 1 }
          : { ...scores, asteroid: scores.asteroid + 1 };
      return withScores(scoreboards, mode, won);
    }
    case "draw":
      return withScores(scoreboards, mode, { ...scores, draws: scores.draws + 1 });
    default:
      return scoreboards;
  }
}

/** The Scoreboards with one Mode's Scoreboard replaced. */
function withScores(scoreboards: Scoreboards, mode: Mode, scores: Scores): Scoreboards {
  return mode === "two-player"
    ? { ...scoreboards, "two-player": scores }
    : { ...scoreboards, "vs-computer": scores };
}

/**
 * The Starters after a Round: the played Mode's Starter flips once the Round is completed,
 * so that the Side that went second opens the next Round. A Round still in progress, which
 * is what an Abandoned Round leaves behind, changes no Starter.
 */
function flipStarter(starters: Starters, mode: Mode, outcome: Outcome): Starters {
  if (outcome.status === "in-progress") return starters;

  return withStarter(starters, mode, otherSide(starters[mode]));
}

/** The Starters with one Mode's Starter replaced. */
function withStarter(starters: Starters, mode: Mode, starter: Side): Starters {
  return mode === "two-player"
    ? { ...starters, "two-player": starter }
    : { ...starters, "vs-computer": starter };
}

/** The Player names with one Side's Player renamed. */
function withPlayerName(playerNames: PlayerNames, side: Side, playerName: string): PlayerNames {
  return side === "rocket"
    ? { ...playerNames, rocket: playerName }
    : { ...playerNames, asteroid: playerName };
}

/** The Side that is not the one given: the Side the Computer takes in vs Computer Mode. */
export function otherSide(side: Side): Side {
  return side === "rocket" ? "asteroid" : "rocket";
}

/** Clean Scoreboards, one per Mode. */
function zeroScoreboards(): Scoreboards {
  return { "two-player": ZERO_SCORES, "vs-computer": ZERO_SCORES };
}

function isGame(target: GameState | Game): target is Game {
  return "round" in target;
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
