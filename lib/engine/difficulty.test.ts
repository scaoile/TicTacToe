import { describe, expect, it } from "vitest";
import {
  DEFAULT_DIFFICULTY,
  chooseDifficulty,
  chooseSide,
  computerMove,
  createGame,
  newGame,
  parseGame,
  placeMark,
  serializeGame,
  switchMode,
  type Difficulty,
  type Game,
  type RandomSource,
  type Side,
} from "./index";

const ALL_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/**
 * The values Easy and Medium are asked to answer for: every hundredth of the way from 0 to 1,
 * and a few that fall outside [0, 1) to show a Cell is still chosen.
 */
const RANDOM_VALUES: readonly number[] = [
  ...Array.from({ length: 101 }, (_, hundredths) => hundredths / 100),
  -0.5,
  2.5,
];

/** A random source that answers with `value` every time it is asked. */
function fixed(value: number): RandomSource {
  return () => value;
}

/** A random source that fails the moment it is read. */
const UNREAD: RandomSource = () => {
  throw new Error("the random source was consulted");
};

/** A vs Computer Game at `difficulty` in which the person plays `playerSide`, fresh Round. */
function vsComputer(difficulty: Difficulty, playerSide: Side): Game {
  return chooseDifficulty(
    chooseSide(switchMode(createGame(), "vs-computer"), playerSide),
    difficulty,
  );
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

describe("a new Game", () => {
  it("is played at the default Difficulty, which is Medium", () => {
    expect(DEFAULT_DIFFICULTY).toBe("medium");
    expect(createGame().difficulty).toBe(DEFAULT_DIFFICULTY);
  });
});

describe("computerMove at Easy", () => {
  it("always places its Mark in an empty Cell, whatever the source answers", () => {
    const positions: readonly { note: string; game: Game }[] = [
      { note: "the Computer opens", game: vsComputer("easy", "asteroid") },
      {
        note: "three Cells are left",
        game: vsComputerWith("easy", "asteroid", [0, 2, 4], [1, 3, 5]),
      },
      {
        note: "one Cell is left",
        game: vsComputerWith("easy", "asteroid", [0, 4, 5, 6], [1, 2, 3, 7]),
      },
    ];

    for (const { note, game } of positions) {
      for (const value of RANDOM_VALUES) {
        const cellIndex = computerMove(game, fixed(value));

        expect(cellIndex, `${note} at ${value}`).not.toBeNull();
        expect(ALL_CELLS, `${note} at ${value}`).toContain(cellIndex);
        expect(game.round.board[cellIndex ?? -1], `${note} at ${value}`).toBeNull();
      }
    }
  });

  it("picks the Cell the source points at rather than a fixed one", () => {
    // Rocket, the Computer, opens on an empty Board, so every Cell is there to be taken.
    const game = vsComputer("easy", "asteroid");

    expect(computerMove(game, fixed(0))).toBe(0);
    expect(computerMove(game, fixed(0.99))).toBe(8);
    expect(computerMove(game, fixed(1))).toBe(8);
    expect(computerMove(game, fixed(-0.5))).toBe(0);
  });

  it("overlooks a Winning line the source does not point at", () => {
    // Asteroid, the Computer, holds Cells 3 and 4 and could complete the middle row at Cell 5.
    const game = vsComputerWith("easy", "rocket", [0, 2, 8], [3, 4]);

    expect(computerMove(game, fixed(0))).toBe(1);
    expect(computerMove(game, fixed(0.5))).toBe(6);
  });
});

describe("computerMove at Medium", () => {
  it("takes an available Winning line without asking the source", () => {
    // Asteroid, the Computer, completes the middle row at Cell 5.
    const middleRow = vsComputerWith("medium", "rocket", [0, 2, 8], [3, 4]);

    expect(computerMove(middleRow, UNREAD)).toBe(5);
  });

  it("takes a Winning line down a diagonal too", () => {
    // Asteroid holds Cells 0 and 4 and completes the main diagonal at Cell 8.
    const diagonal = vsComputerWith("medium", "rocket", [1, 3, 5], [0, 4]);

    expect(computerMove(diagonal, UNREAD)).toBe(8);
  });

  it("blocks the person's immediate Win without asking the source", () => {
    // Rocket holds Cells 6 and 7, so the Computer has to take Cell 8, not the first empty Cell.
    const game = vsComputerWith("medium", "rocket", [5, 6, 7], [2, 4]);

    expect(computerMove(game, UNREAD)).toBe(8);
  });

  it("takes its own Win when the person has one open at the same time", () => {
    // Asteroid completes the middle row at Cell 5 while Rocket threatens Cell 2.
    const game = vsComputerWith("medium", "rocket", [0, 1, 7], [3, 4]);

    expect(computerMove(game, UNREAD)).toBe(5);
  });

  it("plays anywhere it likes when neither a Win nor a loss is open", () => {
    // Asteroid holds Cell 0, Rocket Cells 4 and 8, and neither Side is a Mark from a Win.
    const game = vsComputerWith("medium", "rocket", [4, 8], [0]);

    expect(computerMove(game, fixed(0))).toBe(1);
    expect(computerMove(game, fixed(0.99))).toBe(7);

    for (const value of RANDOM_VALUES) {
      const cellIndex = computerMove(game, fixed(value));

      expect(cellIndex, `at ${value}`).not.toBeNull();
      expect(game.round.board[cellIndex ?? -1], `at ${value}`).toBeNull();
    }
  });
});

describe("computerMove at Hard", () => {
  it("never consults the random source", () => {
    // Rocket opens the Round, so one Mark is all it takes to bring it to Asteroid.
    const game = playFrom(vsComputer("hard", "rocket"), [4]);

    const cellIndex = computerMove(game, UNREAD);

    expect(cellIndex).not.toBeNull();
    expect(computerMove(game, fixed(0))).toBe(cellIndex);
    expect(computerMove(game, fixed(0.99))).toBe(cellIndex);
  });
});

describe("computerMove at every Difficulty", () => {
  it("has no move in Two Player Mode", () => {
    for (const difficulty of ["easy", "medium", "hard"] as const) {
      const game = chooseDifficulty(playFrom(createGame(), [0]), difficulty);

      expect(computerMove(game, fixed(0)), difficulty).toBeNull();
    }
  });

  it("has no move once the Round is over", () => {
    // Rocket fills the top row, which ends the Round before the Computer can answer.
    const finished = playFrom(vsComputer("hard", "rocket"), [0, 3, 1, 4, 2]);
    expect(finished.round.outcome.status).toBe("win");

    for (const difficulty of ["easy", "medium", "hard"] as const) {
      const game = chooseDifficulty(finished, difficulty);

      expect(computerMove(game, fixed(0)), difficulty).toBeNull();
    }
  });
});

describe("chooseDifficulty", () => {
  it("sets the Difficulty without disturbing the Round, the Scoreboards or the Starters", () => {
    const game = playFrom(vsComputer("medium", "rocket"), [4, 0]);

    const chosen = chooseDifficulty(game, "easy");

    expect(chosen.difficulty).toBe("easy");
    expect(chosen.mode).toBe("vs-computer");
    expect(chosen.round).toBe(game.round);
    expect(chosen.scoreboards).toEqual(game.scoreboards);
    expect(chosen.starters).toEqual(game.starters);
  });

  it("leaves the Game alone when the Difficulty is the one already chosen", () => {
    const game = vsComputer("hard", "rocket");

    expect(chooseDifficulty(game, "hard")).toBe(game);
  });

  it("is kept by New Game and by a Mode switch", () => {
    const game = chooseDifficulty(createGame(), "easy");

    expect(newGame(game).difficulty).toBe("easy");
    expect(switchMode(switchMode(game, "vs-computer"), "two-player").difficulty).toBe("easy");
  });

  it("keeps the Scoreboard a single tally per Mode", () => {
    // Two Rounds won by Rocket, the first at Easy and the second at Hard, both in the same
    // Mode. The engine does not police whose turn it is, so the Marks are placed directly.
    const first = playFrom(vsComputer("easy", "rocket"), [0, 3, 1, 4, 2]);
    expect(first.scoreboards["vs-computer"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });

    // The Win flipped that Mode's Starter, so Asteroid opens the second Round.
    const second = playFrom(chooseDifficulty(newGame(first), "hard"), [3, 0, 4, 1, 7, 2]);

    expect(second.round.outcome).toEqual({ status: "win", side: "rocket", line: [0, 1, 2] });
    expect(second.scoreboards["vs-computer"]).toEqual({ rocket: 2, asteroid: 0, draws: 0 });
    expect(second.scoreboards["two-player"]).toEqual({ rocket: 0, asteroid: 0, draws: 0 });
  });
});

describe("the stored Difficulty", () => {
  it("round-trips through the stored Game", () => {
    for (const difficulty of ["easy", "medium", "hard"] as const) {
      const game = vsComputer(difficulty, "asteroid");

      expect(parseGame(serializeGame(game)).difficulty).toBe(difficulty);
      expect(parseGame(serializeGame(game))).toEqual(game);
    }
  });

  it("falls back to the default Difficulty for anything unusable", () => {
    const unusable: readonly unknown[] = [
      "{}",
      '{"difficulty":"impossible"}',
      '{"difficulty":42}',
      '{"difficulty":null}',
      '{"difficulty":["easy"]}',
      '{"difficulty":{"level":"easy"}}',
      { difficulty: "expert" },
      { difficulty: true },
    ];

    for (const data of unusable) {
      expect(parseGame(data).difficulty, `for ${JSON.stringify(data)}`).toBe(DEFAULT_DIFFICULTY);
    }
  });

  it("reads the stored Difficulty alongside the Mode and the Side the person plays", () => {
    const restored = parseGame(
      '{"mode":"vs-computer","playerSide":"asteroid","difficulty":"hard"}',
    );

    expect(restored.mode).toBe("vs-computer");
    expect(restored.playerSide).toBe("asteroid");
    expect(restored.difficulty).toBe("hard");
  });
});
