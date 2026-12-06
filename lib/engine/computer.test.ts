import { describe, expect, it } from "vitest";
import {
  CELL_COUNT,
  chooseDifficulty,
  chooseSide,
  computerMove,
  createGame,
  isComputerTurn,
  otherSide,
  placeMark,
  switchMode,
  type Difficulty,
  type Game,
  type RandomSource,
  type Side,
} from "./index";

const ALL_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/**
 * A random source that fails the moment it is read, which is how these cases show that the
 * perfect play of Hard takes no randomness at all.
 */
const UNUSED_RANDOM: RandomSource = () => {
  throw new Error("Hard consulted the random source");
};

/** A vs Computer Game at `difficulty` in which the person plays `playerSide`, fresh Round. */
function vsComputer(difficulty: Difficulty, playerSide: Side): Game {
  const mode = switchMode(createGame(), "vs-computer");

  return chooseDifficulty(chooseSide(mode, playerSide), difficulty);
}

/** Plays the given Cells in order from the current Game, one Mark per turn. */
function playFrom(game: Game, cellIndices: readonly number[]): Game {
  return cellIndices.reduce<Game>((current, cellIndex) => placeMark(current, cellIndex), game);
}

/**
 * A vs Computer Game at `difficulty` in which the person plays `playerSide` and the Round is
 * already under way, with Rocket holding `rocketCells` and Asteroid `asteroidCells`.
 *
 * The Marks are played a Mark at a time from the Round's opening, Rocket first, so the position
 * is one a Round can actually reach: Rocket holds either as many Cells as Asteroid or exactly
 * one more. The Side to move follows from that, and a position that could not be played is
 * refused rather than quietly built another way.
 */
function vsComputerWith(
  difficulty: Difficulty,
  playerSide: Side,
  rocketCells: readonly number[],
  asteroidCells: readonly number[],
): Game {
  const lead = rocketCells.length - asteroidCells.length;
  if (lead !== 0 && lead !== 1) {
    throw new Error("Rocket opens the Round, so it holds as many Cells as Asteroid or one more");
  }

  const cells = rocketCells.flatMap((cell, index) =>
    index < asteroidCells.length ? [cell, asteroidCells[index]] : [cell],
  );

  return playFrom(vsComputer(difficulty, playerSide), cells);
}

/**
 * Plays out every Mark the person could place, answering each with `computerMove`, and
 * fails if the person ever wins. `plies` counts the Marks still to be placed, so a whole
 * Board explores the entire tree from the position given.
 */
function explorePersonReplies(game: Game, plies: number, path: readonly number[]): void {
  const round = game.round;
  const computer = otherSide(game.playerSide);

  if (round.outcome.status === "win") {
    expect(round.outcome.side, `the person won after ${path.join(", ")}`).toBe(computer);
    return;
  }
  if (round.outcome.status === "draw" || plies === 0) return;

  if (round.activeSide === computer) {
    const cellIndex = computerMove(game, UNUSED_RANDOM);
    expect(cellIndex, `the Computer left the Round after ${path.join(", ")}`).not.toBeNull();
    if (cellIndex === null) return;

    explorePersonReplies(placeMark(game, cellIndex), plies - 1, [...path, cellIndex]);
    return;
  }

  const replies = ALL_CELLS.filter((cellIndex) => round.board[cellIndex] === null);
  for (const cellIndex of replies) {
    explorePersonReplies(placeMark(game, cellIndex), plies - 1, [...path, cellIndex]);
  }
}

describe("computerMove at Hard", () => {
  it("takes the Side the person is not playing", () => {
    expect(otherSide("rocket")).toBe("asteroid");
    expect(otherSide("asteroid")).toBe("rocket");

    // Rocket opens the first Round, so a person playing Rocket waits for a Mark of their
    // own while a person playing Asteroid watches the Computer open.
    expect(computerMove(vsComputer("hard", "rocket"), UNUSED_RANDOM)).toBeNull();
    expect(computerMove(vsComputer("hard", "asteroid"), UNUSED_RANDOM)).not.toBeNull();
  });

  it("places its Mark in an empty Cell as soon as the Round reaches it", () => {
    const game = playFrom(vsComputer("hard", "rocket"), [4]);
    const cellIndex = computerMove(game, UNUSED_RANDOM);

    expect(cellIndex).not.toBeNull();
    expect(ALL_CELLS).toContain(cellIndex);
    expect(game.round.board[cellIndex ?? -1]).toBeNull();
  });

  it("gives the same Cell every time it is asked about the same Board", () => {
    // Two Rounds played out the same way, so the Computer faces one Board twice.
    const once = vsComputerWith("hard", "rocket", [0, 4, 1], [2, 6]);
    const again = vsComputerWith("hard", "rocket", [0, 4, 1], [2, 6]);

    expect(computerMove(once, UNUSED_RANDOM)).not.toBeNull();
    expect(computerMove(once, UNUSED_RANDOM)).toBe(computerMove(once, UNUSED_RANDOM));
    expect(computerMove(once, UNUSED_RANDOM)).toBe(computerMove(again, UNUSED_RANDOM));
  });

  it("has no move in Two Player Mode", () => {
    expect(computerMove(playFrom(createGame(), [0]), UNUSED_RANDOM)).toBeNull();
  });

  it("reports when the Round is waiting on the Computer", () => {
    expect(isComputerTurn(createGame())).toBe(false);
    expect(isComputerTurn(vsComputer("hard", "rocket"))).toBe(false);
    expect(isComputerTurn(vsComputer("hard", "asteroid"))).toBe(true);
    expect(isComputerTurn(playFrom(vsComputer("hard", "rocket"), [4]))).toBe(true);
    expect(isComputerTurn(playFrom(vsComputer("hard", "asteroid"), [4]))).toBe(false);
  });

  it("has no move once the Round is over", () => {
    // Rocket fills the top row, which ends the Round before the Computer can answer.
    const won = playFrom(vsComputer("hard", "rocket"), [0, 3, 1, 4, 2]);

    expect(won.round.outcome.status).toBe("win");
    expect(computerMove(won, UNUSED_RANDOM)).toBeNull();
  });

  it("takes a Winning line when one is open to it", () => {
    // Asteroid, the Computer, holds Cells 3 and 4 and completes the middle row at Cell 5.
    const game = vsComputerWith("hard", "rocket", [0, 2, 8], [3, 4]);

    expect(computerMove(game, UNUSED_RANDOM)).toBe(5);
  });

  it("blocks the person's Winning line when it has none of its own", () => {
    // Rocket holds Cells 6 and 7, so the Computer has to take Cell 8.
    const game = vsComputerWith("hard", "rocket", [5, 6, 7], [2, 4]);

    expect(computerMove(game, UNUSED_RANDOM)).toBe(8);
  });

  describe.each([
    { note: "the person opens", playerSide: "rocket" as Side },
    { note: "the Computer opens", playerSide: "asteroid" as Side },
  ])("when $note", ({ playerSide }) => {
    it("never loses, however the person replies", () => {
      const game = vsComputer("hard", playerSide);
      const computerOpens = computerMove(game, UNUSED_RANDOM) !== null;

      expect(computerOpens).toBe(playerSide === "asteroid");
      explorePersonReplies(game, CELL_COUNT, []);
    });
  });
});
