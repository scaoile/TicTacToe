import { describe, expect, it } from "vitest";
import { createGame, newGame, placeMark, resetScores, type Game } from "./index";

const CLEAN_SCORES = { rocket: 0, asteroid: 0, draws: 0 };

const CLEAN_SCOREBOARDS = { "two-player": CLEAN_SCORES, "vs-computer": CLEAN_SCORES };

/** Rocket fills the top row while Asteroid answers elsewhere, completing a Win. */
const ROCKET_WIN = [0, 3, 1, 4, 2];

/** Asteroid fills the top row on its third turn, completing a Win. */
const ASTEROID_WIN = [3, 0, 4, 1, 8, 2];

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

describe("createGame", () => {
  it("starts with a fresh Round and a clean Scoreboard in every Mode", () => {
    const game = createGame();

    expect(game.round.board).toEqual([null, null, null, null, null, null, null, null, null]);
    expect(game.round.activeSide).toBe("rocket");
    expect(game.round.outcome).toEqual({ status: "in-progress" });
    expect(game.scoreboards).toEqual(CLEAN_SCOREBOARDS);
  });
});

describe("placeMark", () => {
  it("adds one Win to Rocket when Rocket completes a Winning line", () => {
    const game = play(ROCKET_WIN);

    expect(game.round.outcome).toEqual({ status: "win", side: "rocket", line: [0, 1, 2] });
    expect(game.scoreboards["two-player"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });
  });

  it("adds one Win to Asteroid when Asteroid completes a Winning line", () => {
    const game = play(ASTEROID_WIN);

    expect(game.round.outcome).toEqual({ status: "win", side: "asteroid", line: [0, 1, 2] });
    expect(game.scoreboards["two-player"]).toEqual({ rocket: 0, asteroid: 1, draws: 0 });
  });

  it("adds one Draw when the Board fills without a Winning line", () => {
    const game = play(DRAW);

    expect(game.round.outcome).toEqual({ status: "draw" });
    expect(game.scoreboards["two-player"]).toEqual({ rocket: 0, asteroid: 0, draws: 1 });
  });

  it("tallies a completed Round once only", () => {
    const won = play(ROCKET_WIN);
    const emptyCell = won.round.board.findIndex((cell) => cell === null);

    const rejected = placeMark(won, emptyCell);

    expect(rejected).toEqual(won);
    expect(rejected.scoreboards["two-player"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });
  });

  it("tallies nothing when a Mark is rejected", () => {
    const occupied = play([4]);

    const rejected = placeMark(occupied, 4);

    expect(rejected).toEqual(occupied);
    expect(rejected.scoreboards).toEqual(CLEAN_SCOREBOARDS);
  });

  it("adds up the Wins of successive Rounds", () => {
    // The completed Round handed the first Mark to Asteroid, so this Win is played from
    // second position and Rocket still takes the Round.
    const game = playFrom(newGame(play(ROCKET_WIN)), [0, 3, 1, 4, 8, 5]);

    expect(game.round.outcome).toEqual({ status: "win", side: "rocket", line: [3, 4, 5] });
    expect(game.scoreboards["two-player"]).toEqual({ rocket: 2, asteroid: 0, draws: 0 });
  });

  it("tallies into the Mode being played and leaves the other Mode alone", () => {
    const game = play(ROCKET_WIN);

    expect(game.scoreboards["two-player"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });
    expect(game.scoreboards["vs-computer"]).toEqual(CLEAN_SCORES);
  });
});

describe("newGame", () => {
  it("clears the Board and leaves the Scoreboard untouched", () => {
    const won = play(ROCKET_WIN);

    const restarted = newGame(won);

    expect(restarted.round.board).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
    // The completed Round handed the first Mark to Asteroid, so the new Round opens with it.
    expect(restarted.round.activeSide).toBe("asteroid");
    expect(restarted.round.outcome).toEqual({ status: "in-progress" });
    expect(restarted.scoreboards).toEqual(won.scoreboards);
    expect(restarted.starters).toEqual(won.starters);
  });

  it("leaves the Scoreboard untouched when the abandoned Round had no result", () => {
    const abandoned = play([0, 3, 1]);

    const restarted = newGame(abandoned);

    expect(restarted.round.outcome).toEqual({ status: "in-progress" });
    expect(restarted.scoreboards).toEqual(CLEAN_SCOREBOARDS);
  });
});

describe("resetScores", () => {
  it("clears the played Mode's Scoreboard and leaves the Board alone", () => {
    const drawn = play(DRAW);

    const reset = resetScores(drawn, "two-player");

    expect(reset.scoreboards["two-player"]).toEqual(CLEAN_SCORES);
    expect(reset.round).toEqual(drawn.round);
    expect(reset.starters).toEqual(drawn.starters);
  });

  it("clears only the named Mode's Scoreboard", () => {
    const won = play(ROCKET_WIN);

    const reset = resetScores(won, "vs-computer");

    expect(reset.scoreboards["two-player"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });
    expect(reset.scoreboards["vs-computer"]).toEqual(CLEAN_SCORES);
    expect(reset.round).toEqual(won.round);
  });
});
