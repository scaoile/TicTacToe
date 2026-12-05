import { describe, expect, it } from "vitest";
import {
  CELL_COUNT,
  chooseSide,
  computerMove,
  createGame,
  isComputerTurn,
  otherSide,
  parseGame,
  placeMark,
  switchMode,
  type Game,
  type Outcome,
  type Side,
} from "./index";

const ALL_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** A vs Computer Game in which the person plays `playerSide`, from a fresh Round. */
function vsComputer(playerSide: Side): Game {
  return chooseSide(switchMode(createGame(), "vs-computer"), playerSide);
}

/**
 * A vs Computer Game with a Board set up directly, which is how a position the Computer has
 * to answer at once is reached. The Round is seeded through the engine's stored form.
 */
function seeded(
  playerSide: Side,
  board: readonly (Side | null)[],
  activeSide: Side,
  outcome: Outcome = { status: "in-progress" },
): Game {
  return parseGame({
    mode: "vs-computer",
    playerSide,
    round: { board, activeSide, outcome },
  });
}

/** Plays the given Cells in order from the current Game, one Mark per turn. */
function playFrom(game: Game, cellIndices: readonly number[]): Game {
  return cellIndices.reduce<Game>((current, cellIndex) => placeMark(current, cellIndex), game);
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
    const cellIndex = computerMove(game);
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

describe("computerMove", () => {
  it("takes the Side the person is not playing", () => {
    expect(otherSide("rocket")).toBe("asteroid");
    expect(otherSide("asteroid")).toBe("rocket");

    // Rocket opens the first Round, so a person playing Rocket waits for a Mark of their
    // own while a person playing Asteroid watches the Computer open.
    expect(computerMove(vsComputer("rocket"))).toBeNull();
    expect(computerMove(vsComputer("asteroid"))).not.toBeNull();
  });

  it("places its Mark in an empty Cell as soon as the Round reaches it", () => {
    const game = playFrom(vsComputer("rocket"), [4]);
    const cellIndex = computerMove(game);

    expect(cellIndex).not.toBeNull();
    expect(ALL_CELLS).toContain(cellIndex);
    expect(game.round.board[cellIndex ?? -1]).toBeNull();
  });

  it("gives the same Cell every time it is asked about the same Board", () => {
    const board: readonly (Side | null)[] = [
      "rocket",
      null,
      "asteroid",
      null,
      "rocket",
      null,
      "asteroid",
      null,
      null,
    ];
    const once = seeded("rocket", board, "asteroid");
    const again = seeded("rocket", board, "asteroid");

    expect(computerMove(once)).not.toBeNull();
    expect(computerMove(once)).toBe(computerMove(once));
    expect(computerMove(once)).toBe(computerMove(again));
  });

  it("has no move in Two Player Mode", () => {
    expect(computerMove(playFrom(createGame(), [0]))).toBeNull();
  });

  it("reports when the Round is waiting on the Computer", () => {
    expect(isComputerTurn(createGame())).toBe(false);
    expect(isComputerTurn(vsComputer("rocket"))).toBe(false);
    expect(isComputerTurn(vsComputer("asteroid"))).toBe(true);
    expect(isComputerTurn(playFrom(vsComputer("rocket"), [4]))).toBe(true);
    expect(isComputerTurn(playFrom(vsComputer("asteroid"), [4]))).toBe(false);
  });

  it("has no move once the Round is over", () => {
    const won = seeded(
      "rocket",
      ["rocket", "rocket", "rocket", "asteroid", "asteroid", null, null, null, null],
      "asteroid",
      { status: "win", side: "rocket", line: [0, 1, 2] },
    );

    expect(won.round.outcome.status).toBe("win");
    expect(computerMove(won)).toBeNull();
  });

  it("takes a Winning line when one is open to it", () => {
    // Asteroid, the Computer, holds Cells 3 and 4 and completes the middle row at Cell 5.
    const game = seeded(
      "rocket",
      ["rocket", null, "rocket", "asteroid", "asteroid", null, null, null, null],
      "asteroid",
    );

    expect(computerMove(game)).toBe(5);
  });

  it("blocks the person's Winning line when it has none of its own", () => {
    // Rocket holds Cells 0 and 1, so the Computer has to take Cell 2.
    const game = seeded(
      "rocket",
      ["rocket", "rocket", null, "asteroid", null, null, null, null, null],
      "asteroid",
    );

    expect(computerMove(game)).toBe(2);
  });

  describe.each([
    { note: "the person opens", playerSide: "rocket" as Side },
    { note: "the Computer opens", playerSide: "asteroid" as Side },
  ])("when $note", ({ playerSide }) => {
    it("never loses, however the person replies", () => {
      const game = vsComputer(playerSide);
      const computerOpens = computerMove(game) !== null;

      expect(computerOpens).toBe(playerSide === "asteroid");
      explorePersonReplies(game, CELL_COUNT, []);
    });
  });
});
