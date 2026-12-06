import { describe, expect, it } from "vitest";
import {
  chooseSide,
  createGame,
  needsModeConfirmation,
  needsSideConfirmation,
  newGame,
  parseGame,
  placeMark,
  serializeGame,
  switchMode,
  type Game,
  type Side,
} from "./index";

const CLEAN_SCORES = { rocket: 0, asteroid: 0, draws: 0 };

const CLEAN_SCOREBOARDS = { "two-player": CLEAN_SCORES, "vs-computer": CLEAN_SCORES };

/** Rocket as the Starter of the very first Round in either Mode. */
const FIRST_STARTERS = { "two-player": "rocket", "vs-computer": "rocket" } as const;

const EMPTY_BOARD = [null, null, null, null, null, null, null, null, null];

/** Rocket fills the top row while Asteroid answers elsewhere, completing a Win. */
const ROCKET_WIN = [0, 3, 1, 4, 2];

/** All nine Cells fill with neither Side holding a Winning line. */
const DRAW = [0, 1, 2, 4, 3, 5, 7, 6, 8];

/** Plays the given Cells in order from the current Game, one Mark per turn. */
function playFrom(game: Game, cellIndices: readonly number[]): Game {
  return cellIndices.reduce<Game>((current, cellIndex) => placeMark(current, cellIndex), game);
}

/** Plays the given Cells in order from a new Game, one Mark per turn. */
function play(cellIndices: readonly number[]): Game {
  return playFrom(createGame(), cellIndices);
}

/** A Game in the given Mode, from a fresh Round. */
function inMode(mode: "two-player" | "vs-computer"): Game {
  return switchMode(createGame(), mode);
}

/**
 * A Game in vs Computer Mode in which Rocket, the person's Side, is one Mark from losing the
 * top row: Asteroid holds the first two Cells, so the Round is worth keeping.
 */
function losingRoundInComputerMode(): Game {
  return playFrom(inMode("vs-computer"), [3, 0, 4, 1]);
}

/**
 * Chooses the Side as the interface does: it asks first when there is a Round to lose, and only
 * chooses once the person agrees. `agrees` is the person's answer to the question.
 */
function chooseSideAfterAsking(game: Game, side: Side, agrees: boolean): Game {
  if (needsSideConfirmation(game, side) && !agrees) return game;

  return chooseSide(game, side);
}

describe("a new Game", () => {
  it("is played between two people, with Rocket as the person's Side", () => {
    const game = createGame();

    expect(game.mode).toBe("two-player");
    expect(game.playerSide).toBe("rocket");
  });
});

describe("switchMode", () => {
  it("starts a new Round in the new Mode", () => {
    const abandoned = play([0, 3, 1]);
    expect(abandoned.round.board.filter((cell) => cell !== null)).toHaveLength(3);

    const switched = switchMode(abandoned, "vs-computer");

    expect(switched.mode).toBe("vs-computer");
    expect(switched.round.board).toEqual(EMPTY_BOARD);
    expect(switched.round.outcome).toEqual({ status: "in-progress" });
    expect(switched.round.activeSide).toBe(FIRST_STARTERS["vs-computer"]);
  });

  it("disturbs neither the Scoreboards nor the Starters", () => {
    const drawn = play(DRAW);

    const switched = switchMode(drawn, "vs-computer");

    expect(switched.scoreboards).toEqual(drawn.scoreboards);
    expect(switched.scoreboards["two-player"]).toEqual({ ...CLEAN_SCORES, draws: 1 });
    expect(switched.starters).toEqual(drawn.starters);
    expect(switched.starters["two-player"]).toBe("asteroid");
  });

  it("leaves the Round in progress alone when the Mode is the one already being played", () => {
    const game = play([0, 3]);

    expect(switchMode(game, "two-player")).toBe(game);
  });

  it("tallies the new Mode's Scoreboard once a Round is played there", () => {
    const switched = inMode("vs-computer");
    const won = playFrom(switched, ROCKET_WIN);

    expect(won.round.outcome).toEqual({ status: "win", side: "rocket", line: [0, 1, 2] });
    expect(won.scoreboards["vs-computer"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });
    expect(won.scoreboards["two-player"]).toEqual(CLEAN_SCORES);
  });

  it("flips the new Mode's Starter, and only that one", () => {
    const won = playFrom(inMode("vs-computer"), ROCKET_WIN);

    expect(won.starters["vs-computer"]).toBe("asteroid");
    expect(won.starters["two-player"]).toBe("rocket");
    expect(newGame(won).round.activeSide).toBe("asteroid");
  });
});

describe("each Mode's Scoreboard and Starter", () => {
  it("are independent of the other Mode across a switch", () => {
    const twoPlayerDraw = play(DRAW);
    const switched = switchMode(twoPlayerDraw, "vs-computer");
    const computerWin = playFrom(switched, ROCKET_WIN);

    expect(computerWin.scoreboards["two-player"]).toEqual({ ...CLEAN_SCORES, draws: 1 });
    expect(computerWin.scoreboards["vs-computer"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });

    // The two-player Draw handed that Mode's first Mark to Asteroid and the vs Computer Win
    // did the same to its own Mode; neither touched the other.
    expect(computerWin.starters).toEqual({ "two-player": "asteroid", "vs-computer": "asteroid" });

    const backAgain = switchMode(computerWin, "two-player");

    expect(backAgain.round.activeSide).toBe("asteroid");
    expect(backAgain.scoreboards).toEqual(computerWin.scoreboards);
    expect(backAgain.starters).toEqual(computerWin.starters);
  });

  it("survive a Mode switch in the stored Game", () => {
    const switched = playFrom(inMode("vs-computer"), ROCKET_WIN);

    expect(parseGame(serializeGame(switched))).toEqual(switched);
  });
});

describe("needsModeConfirmation", () => {
  it("is false for an empty Board", () => {
    const game = createGame();

    expect(needsModeConfirmation(game, "vs-computer")).toBe(false);
    expect(needsModeConfirmation(game, "two-player")).toBe(false);
  });

  it("is true once a Mark is on the Board and the switch is to another Mode", () => {
    const game = play([4]);

    expect(needsModeConfirmation(game, "vs-computer")).toBe(true);
  });

  it("is false for the Mode already being played, Marks or not", () => {
    const game = playFrom(inMode("vs-computer"), [4]);

    expect(needsModeConfirmation(game, "vs-computer")).toBe(false);
    expect(needsModeConfirmation(play([0, 3, 1]), "two-player")).toBe(false);
  });

  it("is false once the Round is over and the Board is empty again", () => {
    const restarted = newGame(play(DRAW));

    expect(needsModeConfirmation(restarted, "vs-computer")).toBe(false);
  });
});

describe("needsSideConfirmation", () => {
  it("is false for an empty Board", () => {
    const game = inMode("vs-computer");

    expect(needsSideConfirmation(game, "asteroid")).toBe(false);
    expect(needsSideConfirmation(game, "rocket")).toBe(false);
  });

  it("is true once a Mark is on the Board and the switch is to another Side", () => {
    const game = playFrom(inMode("vs-computer"), [4]);

    expect(needsSideConfirmation(game, "asteroid")).toBe(true);
    expect(needsSideConfirmation(game, "rocket")).toBe(false);
  });

  it("is false for the Side already being played, Marks or not", () => {
    const game = losingRoundInComputerMode();

    expect(needsSideConfirmation(game, "rocket")).toBe(false);

    // The person plays Asteroid here, so asking for Asteroid again asks nothing of them.
    const asAsteroid = playFrom(chooseSide(inMode("vs-computer"), "asteroid"), [4]);

    expect(needsSideConfirmation(asAsteroid, "asteroid")).toBe(false);
  });

  it("is false in Two Player Mode, Marks or not", () => {
    expect(needsSideConfirmation(createGame(), "asteroid")).toBe(false);
    expect(needsSideConfirmation(play([0, 3, 1]), "asteroid")).toBe(false);
  });

  it("is false once the Round is over and the Board is empty again", () => {
    const restarted = newGame(playFrom(inMode("vs-computer"), DRAW));

    expect(needsSideConfirmation(restarted, "asteroid")).toBe(false);
  });

  it("changes nothing when the person declines the switch", () => {
    const game = losingRoundInComputerMode();

    const declined = chooseSideAfterAsking(game, "asteroid", false);

    // Declining means `chooseSide` is never called: Board, active Side, Scoreboard and Starter
    // are all left exactly as they were.
    expect(declined).toBe(game);
  });

  it("asks beside the Mode question, which keeps asking as it does today", () => {
    const game = playFrom(inMode("vs-computer"), [4]);

    expect(needsSideConfirmation(game, "asteroid")).toBe(true);
    expect(needsModeConfirmation(game, "two-player")).toBe(true);
  });
});

describe("chooseSide", () => {
  it("sets the Side the person plays without touching a Scoreboard or a Starter", () => {
    const game = playFrom(inMode("vs-computer"), ROCKET_WIN);
    const chosen = chooseSide(game, "asteroid");

    expect(chosen.playerSide).toBe("asteroid");
    expect(chosen.mode).toBe("vs-computer");
    expect(chosen.scoreboards).toEqual(game.scoreboards);
    expect(chosen.starters).toEqual(game.starters);
    expect(chosen.round.board).toEqual(EMPTY_BOARD);
  });

  it("abandons the Round for nothing once the person confirms the switch", () => {
    const losing = losingRoundInComputerMode();
    expect(losing.round.board.slice(0, 2)).toEqual(["asteroid", "asteroid"]);

    const switched = chooseSideAfterAsking(losing, "asteroid", true);

    expect(switched.playerSide).toBe("asteroid");
    expect(switched.round.board).toEqual(EMPTY_BOARD);
    expect(switched.round.outcome).toEqual({ status: "in-progress" });
    // The Round the person walked away from tallied nothing and moved no Starter.
    expect(switched.scoreboards).toEqual(losing.scoreboards);
    expect(switched.starters).toEqual(losing.starters);
    expect(switched.round.starter).toBe("rocket");
  });

  it("leaves the Game alone when the person's Side is the one already chosen", () => {
    const game = inMode("vs-computer");

    expect(chooseSide(game, "rocket")).toBe(game);
  });
});

describe("the Starter in vs Computer Mode", () => {
  it("alternates after a completed Round, even when the Computer opened it", () => {
    // The person plays Asteroid, so the Computer opens as Rocket.
    const opened = chooseSide(inMode("vs-computer"), "asteroid");
    expect(opened.round.activeSide).toBe("rocket");

    // Rocket, the Computer's Side, fills the top row over the person's replies.
    const won = playFrom(opened, ROCKET_WIN);

    expect(won.round.outcome).toEqual({ status: "win", side: "rocket", line: [0, 1, 2] });
    expect(won.starters["vs-computer"]).toBe("asteroid");
    expect(newGame(won).round.activeSide).toBe("asteroid");
    expect(newGame(won).playerSide).toBe("asteroid");
  });

  it("alternates after a Draw too", () => {
    const drawn = playFrom(inMode("vs-computer"), DRAW);

    expect(drawn.starters["vs-computer"]).toBe("asteroid");
    expect(newGame(drawn).round.activeSide).toBe("asteroid");
    expect(drawn.scoreboards["vs-computer"]).toEqual({ ...CLEAN_SCORES, draws: 1 });
  });

  it("stays put through an Abandoned Round", () => {
    const abandoned = playFrom(inMode("vs-computer"), [0, 3, 1]);

    const restarted = newGame(abandoned);

    expect(restarted.starters).toEqual(FIRST_STARTERS);
    expect(restarted.scoreboards).toEqual(CLEAN_SCOREBOARDS);
  });
});
