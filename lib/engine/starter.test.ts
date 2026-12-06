import { describe, expect, it } from "vitest";
import {
  DEFAULT_MODE,
  createGame,
  newGame,
  parseGame,
  placeMark,
  serializeGame,
  switchMode,
  type Game,
  type Starters,
} from "./index";

/** Rocket fills the top row while Asteroid answers elsewhere, completing a Win. */
const ROCKET_WIN = [0, 3, 1, 4, 2];

/** All nine Cells fill with neither Side holding a Winning line. */
const DRAW = [0, 1, 2, 4, 3, 5, 7, 6, 8];

/** Rocket as the Starter of the very first Round in either Mode. */
const FIRST_STARTERS: Starters = { "two-player": "rocket", "vs-computer": "rocket" };

/** Plays the given Cells in order from the current Game, one Mark per turn. */
function playFrom(game: Game, cellIndices: readonly number[]): Game {
  return cellIndices.reduce<Game>((current, cellIndex) => placeMark(current, cellIndex), game);
}

/** Plays the given Cells in order from a new Game, one Mark per turn. */
function play(cellIndices: readonly number[]): Game {
  return playFrom(createGame(), cellIndices);
}

/**
 * A Game with each Mode's Starter handed to Asteroid, reached the only way a person can reach
 * it: by winning a Round in each Mode. Switching back to Two Player abandons the second Win and
 * opens a fresh Round there, so the Game is left in the Mode the person last chose.
 */
function startedByAsteroid(): Game {
  const twoPlayer = play(ROCKET_WIN);
  const computer = playFrom(switchMode(twoPlayer, "vs-computer"), ROCKET_WIN);

  return switchMode(computer, "two-player");
}

describe("the first Round", () => {
  it("is opened by Rocket in both Modes", () => {
    const game = createGame();

    expect(game.starters).toEqual(FIRST_STARTERS);
    expect(game.round.activeSide).toBe("rocket");
  });
});

describe("a completed Round", () => {
  it("hands the next Round to Asteroid after a Rocket Win", () => {
    const won = play(ROCKET_WIN);

    expect(won.round.outcome).toEqual({ status: "win", side: "rocket", line: [0, 1, 2] });
    expect(won.starters[DEFAULT_MODE]).toBe("asteroid");
    expect(newGame(won).round.activeSide).toBe("asteroid");
  });

  it("hands the next Round back to Rocket when Asteroid opened the Round and won", () => {
    const opened = newGame(play(DRAW));
    expect(opened.round.activeSide).toBe("asteroid");

    // Asteroid opens on cell 0 and completes the top row on its third turn.
    const won = playFrom(opened, [0, 4, 1, 5, 2]);

    expect(won.round.outcome).toEqual({ status: "win", side: "asteroid", line: [0, 1, 2] });
    expect(won.starters[DEFAULT_MODE]).toBe("rocket");
    expect(newGame(won).round.activeSide).toBe("rocket");
  });

  it("hands the next Round to Asteroid after a Draw", () => {
    const drawn = play(DRAW);

    expect(drawn.round.outcome).toEqual({ status: "draw" });
    expect(drawn.starters[DEFAULT_MODE]).toBe("asteroid");
    expect(newGame(drawn).round.activeSide).toBe("asteroid");
  });

  it("keeps naming the Side that opened it after it is completed", () => {
    const won = play(ROCKET_WIN);

    // The Mode's Starter has moved on to the next Round, while the Round still on the Board
    // goes on naming the Side that opened it.
    expect(won.starters[DEFAULT_MODE]).toBe("asteroid");
    expect(won.round.starter).toBe("rocket");
    expect(newGame(won).round.starter).toBe("asteroid");
  });

  it("flips the Starter back again after the following Round is completed", () => {
    const twoRounds = playFrom(newGame(play(DRAW)), DRAW);

    expect(twoRounds.round.outcome).toEqual({ status: "draw" });
    expect(twoRounds.starters).toEqual(FIRST_STARTERS);
    expect(newGame(twoRounds).round.activeSide).toBe("rocket");
  });

  it("flips the Starter once only when a Mark after the end is rejected", () => {
    const won = play(ROCKET_WIN);
    const emptyCell = won.round.board.findIndex((cell) => cell === null);

    const rejected = placeMark(won, emptyCell);

    expect(rejected).toBe(won);
    expect(rejected.starters[DEFAULT_MODE]).toBe("asteroid");
    expect(newGame(rejected).round.activeSide).toBe("asteroid");
  });
});

describe("an Abandoned Round", () => {
  it("leaves both the Scoreboard and the Starter alone", () => {
    const abandoned = play([0, 3, 1]);

    const restarted = newGame(abandoned);

    expect(restarted.scoreboards).toEqual(createGame().scoreboards);
    expect(restarted.starters).toEqual(FIRST_STARTERS);
    expect(restarted.round.activeSide).toBe("rocket");
  });

  it("does not let the Side that opened the Round escape it by starting over", () => {
    const opened = newGame(play(DRAW));
    expect(opened.round.activeSide).toBe("asteroid");

    // Rocket answers the Asteroid that opened this Round, then New Game abandons it.
    const abandoned = playFrom(opened, [0, 4]);
    const restarted = newGame(abandoned);

    expect(restarted.starters).toEqual({ "two-player": "asteroid", "vs-computer": "rocket" });
    expect(restarted.round.activeSide).toBe("asteroid");
    expect(restarted.scoreboards).toEqual(play(DRAW).scoreboards);
  });
});

describe("each Mode's Starter", () => {
  it("flips only the Mode the Round was played in", () => {
    const game = startedByAsteroid();

    const drawn = playFrom(game, DRAW);

    expect(drawn.round.outcome).toEqual({ status: "draw" });
    expect(drawn.starters["two-player"]).toBe("rocket");
    expect(drawn.starters["vs-computer"]).toBe("asteroid");
    // The Draw went onto the played Mode's Scoreboard, and only there: each Mode keeps the
    // Rocket Win it already had.
    expect(drawn.scoreboards).toEqual({
      "two-player": { rocket: 1, asteroid: 0, draws: 1 },
      "vs-computer": { rocket: 1, asteroid: 0, draws: 0 },
    });
  });

  it("opens a New Game with the played Mode's Starter and disturbs no other", () => {
    // A Rocket Win in Two Player Mode hands that Mode's opening Mark to Asteroid.
    const game = play(ROCKET_WIN);

    const restarted = newGame(game);

    expect(restarted.round.activeSide).toBe("asteroid");
    expect(restarted.starters).toEqual({ "two-player": "asteroid", "vs-computer": "rocket" });
  });
});

describe("serializeGame and parseGame", () => {
  it("round-trips both Modes' Starters", () => {
    // A Draw in vs Computer Mode flips that Mode's Starter and leaves the other one alone.
    const game = playFrom(switchMode(createGame(), "vs-computer"), DRAW);

    expect(parseGame(serializeGame(game))).toEqual(game);
    expect(parseGame(serializeGame(game)).starters).toEqual({
      "two-player": "rocket",
      "vs-computer": "asteroid",
    });
  });

  it("starts from Rocket in both Modes when nothing usable is stored", () => {
    for (const data of [undefined, null, "", "not json", "{}", '{"starters":"nope"}']) {
      expect(parseGame(data).starters, `for ${JSON.stringify(data)}`).toEqual(FIRST_STARTERS);
    }
  });
});
