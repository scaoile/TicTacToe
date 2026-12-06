export { computerMove, isComputerTurn } from "./computer";
export {
  chooseDifficulty,
  chooseSide,
  createGame,
  needsModeConfirmation,
  needsSideConfirmation,
  newGame,
  otherSide,
  placeMark,
  renamePlayer,
  resetScores,
  sideName,
  switchMode,
} from "./game";
export { parseGame, serializeGame } from "./persistence";
export {
  RESULT_MESSAGES,
  resultKind,
  resultLine,
  resultLineIndex,
  type ResultKind,
  type SettledOutcome,
} from "./result-message";
export { STORAGE_KEY, browserStorage, loadGame, saveGame, type StorageLike } from "./storage";
export {
  cellCentre,
  winningLineGeometry,
  type Point,
  type WinningLineGeometry,
} from "./winning-line";
export {
  BOARD_SIZE,
  CELL_COUNT,
  DEFAULT_DIFFICULTY,
  DEFAULT_MODE,
  DEFAULT_PLAYER_NAMES,
  DEFAULT_PLAYER_SIDE,
  MAX_PLAYER_NAME_LENGTH,
  type Board,
  type Cell,
  type Difficulty,
  type Game,
  type Mode,
  type Outcome,
  type PlayerNames,
  type RandomSource,
  type Round,
  type Scoreboards,
  type Scores,
  type Side,
  type Starters,
  type WinningLine,
} from "./types";
