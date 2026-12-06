import { describe, expect, it } from "vitest";
import { createGame, newGame, placeMark, type Game } from "./index";

/**
 * The eight Winning lines, written out here as the tests' own source of truth rather
 * than taken from the engine.
 */
const WINNING_LINES: readonly { name: string; cells: readonly [number, number, number] }[] = [
  { name: "top row", cells: [0, 1, 2] },
  { name: "middle row", cells: [3, 4, 5] },
  { name: "bottom row", cells: [6, 7, 8] },
  { name: "left column", cells: [0, 3, 6] },
  { name: "middle column", cells: [1, 4, 7] },
  { name: "right column", cells: [2, 5, 8] },
  { name: "main diagonal", cells: [0, 4, 8] },
  { name: "anti diagonal", cells: [2, 4, 6] },
];

const ALL_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

const EMPTY_BOARD = [null, null, null, null, null, null, null, null, null];

/** Plays the given Cells in order from a new Game, one Mark per turn. */
function play(cellIndices: readonly number[]): Game {
  return cellIndices.reduce<Game>((game, cellIndex) => placeMark(game, cellIndex), createGame());
}

function holdsWinningLine(cells: readonly number[]): boolean {
  return WINNING_LINES.some((line) => line.cells.every((cell) => cells.includes(cell)));
}

/** Cells outside the Winning line that never add up to a Winning line of their own. */
function fillerCells(line: readonly [number, number, number], count: number): number[] {
  const fillers: number[] = [];
  for (const cell of ALL_CELLS.filter((cell) => !line.includes(cell))) {
    if (holdsWinningLine([...fillers, cell])) continue;
    fillers.push(cell);
    if (fillers.length === count) return fillers;
  }
  throw new Error(`no ${count} filler Cells outside the Winning line ${line.join("-")}`);
}

/** Rocket places three Cells of the line on its first three turns and completes it. */
function rocketCompletesLine(line: readonly [number, number, number]): number[] {
  const [first, second] = fillerCells(line, 2);
  return [line[0], first, line[1], second, line[2]];
}

/** Asteroid answers Rocket's filler Cells and completes the line on its third turn. */
function asteroidCompletesLine(line: readonly [number, number, number]): number[] {
  const [first, second, third] = fillerCells(line, 3);
  return [first, line[0], second, line[1], third, line[2]];
}

describe("newGame", () => {
  it("starts a Round with an empty Board, in progress, with Rocket active", () => {
    const round = newGame(createGame()).round;

    expect(round.board).toEqual(EMPTY_BOARD);
    expect(round.activeSide).toBe("rocket");
    expect(round.outcome).toEqual({ status: "in-progress" });
  });

  it("clears the Board and starts a fresh Round after a completed Round", () => {
    const won = play(rocketCompletesLine([0, 1, 2]));
    expect(won.round.outcome.status).toBe("win");

    const restarted = newGame(won);

    expect(restarted.round.board).toEqual(EMPTY_BOARD);
    // The completed Round handed the first Mark to Asteroid, and the Scoreboard stands.
    expect(restarted.round.activeSide).toBe("asteroid");
    expect(restarted.round.outcome).toEqual({ status: "in-progress" });
    expect(restarted.scoreboards).toEqual(won.scoreboards);
  });
});

describe("placeMark", () => {
  it("places the active Side's Mark and alternates the active Side", () => {
    const afterRocket = placeMark(createGame(), 4);
    expect(afterRocket.round.board[4]).toBe("rocket");
    expect(afterRocket.round.activeSide).toBe("asteroid");

    const afterAsteroid = placeMark(afterRocket, 0);
    expect(afterAsteroid.round.board[0]).toBe("asteroid");
    expect(afterAsteroid.round.activeSide).toBe("rocket");
    expect(afterAsteroid.round.outcome).toEqual({ status: "in-progress" });
  });

  describe.each(WINNING_LINES)("for the $name", ({ cells }) => {
    it("declares a Win for Rocket with that Winning line", () => {
      const round = play(rocketCompletesLine(cells)).round;

      expect(round.outcome).toEqual({ status: "win", side: "rocket", line: cells });
      expect(cells.map((cell) => round.board[cell])).toEqual(["rocket", "rocket", "rocket"]);
    });

    it("declares a Win for Asteroid with that Winning line", () => {
      const round = play(asteroidCompletesLine(cells)).round;

      expect(round.outcome).toEqual({ status: "win", side: "asteroid", line: cells });
      expect(cells.map((cell) => round.board[cell])).toEqual(["asteroid", "asteroid", "asteroid"]);
    });
  });

  it("announces a Draw when all nine Cells are full and no Side has a Winning line", () => {
    const round = play([0, 1, 2, 4, 3, 5, 7, 6, 8]).round;

    expect(round.board.every((cell) => cell !== null)).toBe(true);
    expect(holdsWinningLine(ALL_CELLS.filter((cell) => round.board[cell] === "rocket"))).toBe(
      false,
    );
    expect(holdsWinningLine(ALL_CELLS.filter((cell) => round.board[cell] === "asteroid"))).toBe(
      false,
    );
    expect(round.outcome).toEqual({ status: "draw" });
  });

  it("declares a Win, not a Draw, when the ninth Mark completes a Winning line", () => {
    const round = play([5, 3, 8, 4, 0, 6, 1, 7, 2]).round;

    expect(round.board.every((cell) => cell !== null)).toBe(true);
    expect(round.outcome).toEqual({ status: "win", side: "rocket", line: [0, 1, 2] });
  });

  it("rejects a Mark in an occupied Cell and leaves the Game unchanged", () => {
    const occupied = play([4]);

    const rejected = placeMark(occupied, 4);

    expect(rejected).toEqual(occupied);
    expect(rejected.round.board[4]).toBe("rocket");
    expect(rejected.round.activeSide).toBe("asteroid");
  });

  it("rejects a Mark in a Cell that does not exist and leaves the Game unchanged", () => {
    const start = createGame();

    expect(placeMark(start, 9)).toEqual(start);
    expect(placeMark(start, -1)).toEqual(start);
  });

  it("rejects any Mark after the Round ended in a Win and leaves the Game unchanged", () => {
    const won = play(rocketCompletesLine([0, 4, 8]));
    const emptyCell = won.round.board.findIndex((cell) => cell === null);

    const rejected = placeMark(won, emptyCell);

    expect(rejected).toEqual(won);
    expect(rejected.round.board[emptyCell]).toBeNull();
  });

  it("rejects any Mark after the Round ended in a Draw and leaves the Game unchanged", () => {
    const drawn = play([0, 1, 2, 4, 3, 5, 7, 6, 8]);

    const rejected = placeMark(drawn, 4);

    expect(rejected).toEqual(drawn);
  });
});
