import { describe, expect, it } from "vitest";
import {
  createGame,
  DEFAULT_PLAYER_NAMES,
  MAX_PLAYER_NAME_LENGTH,
  parseGame,
  placeMark,
  renamePlayer,
  serializeGame,
  type Game,
} from "./index";

/** Rocket fills the top row while Asteroid answers elsewhere, completing a Win. */
const ROCKET_WIN = [0, 3, 1, 4, 2];

/** Plays the given Cells in order from a new Game, one Mark per turn. */
function play(cellIndices: readonly number[]): Game {
  return cellIndices.reduce<Game>((game, cellIndex) => placeMark(game, cellIndex), createGame());
}

/** A stored Game carrying the two given Player names. */
function storedNames(rocket: unknown, asteroid: unknown): string {
  return JSON.stringify({ playerNames: { rocket, asteroid } });
}

describe("createGame", () => {
  it("names each Side's Player after its Side", () => {
    expect(createGame().playerNames).toEqual({ rocket: "Rocket", asteroid: "Asteroid" });
    expect(createGame().playerNames).toEqual(DEFAULT_PLAYER_NAMES);
  });
});

describe("renamePlayer", () => {
  it("renames the Player of one Side and leaves the other alone", () => {
    const renamed = renamePlayer(createGame(), "rocket", "Ada");

    expect(renamed.playerNames).toEqual({ rocket: "Ada", asteroid: "Asteroid" });
  });

  it("leaves both Scoreboards, both Starters and the Round unchanged", () => {
    const won = play(ROCKET_WIN);

    const renamed = renamePlayer(won, "asteroid", "Boulder");

    expect(renamed.scoreboards).toEqual(won.scoreboards);
    expect(renamed.starters).toEqual(won.starters);
    expect(renamed.round).toEqual(won.round);
    // The tally Rocket won is still Rocket's: it belongs to the Side, not to a name.
    expect(renamed.scoreboards["two-player"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });
  });

  it("leaves the Round in progress as it is", () => {
    const started = play([0, 4]);

    const renamed = renamePlayer(started, "rocket", "Ada");

    expect(renamed.round.board).toEqual(started.round.board);
    expect(renamed.round.activeSide).toBe(started.round.activeSide);
    expect(renamed.round.outcome).toEqual({ status: "in-progress" });
  });

  it("leaves the Game as it is when the name comes back unchanged", () => {
    const game = renamePlayer(createGame(), "rocket", "Ada");

    expect(renamePlayer(game, "rocket", "Ada")).toBe(game);
    expect(renamePlayer(game, "rocket", "  Ada  ")).toBe(game);
  });

  it("leaves the Mode, the Side the person plays and the Difficulty alone", () => {
    const game = createGame();

    const renamed = renamePlayer(game, "rocket", "Ada");

    expect(renamed.mode).toBe(game.mode);
    expect(renamed.playerSide).toBe(game.playerSide);
    expect(renamed.difficulty).toBe(game.difficulty);
  });
});

describe("renamePlayer sanitising", () => {
  it("trims the whitespace around a name", () => {
    expect(renamePlayer(createGame(), "rocket", "   Ada\t\n").playerNames.rocket).toBe("Ada");
  });

  it("squeezes a run of whitespace inside a name to one space", () => {
    expect(renamePlayer(createGame(), "rocket", "Ada   Lovelace").playerNames.rocket).toBe(
      "Ada Lovelace",
    );
  });

  it("caps an overlong name at the maximum length", () => {
    const overlong = "a".repeat(MAX_PLAYER_NAME_LENGTH + 12);

    const renamed = renamePlayer(createGame(), "asteroid", overlong);

    expect(renamed.playerNames.asteroid).toBe("a".repeat(MAX_PLAYER_NAME_LENGTH));
    expect(renamed.playerNames.asteroid).toHaveLength(MAX_PLAYER_NAME_LENGTH);
  });

  it("does not leave a space at the end of a name it had to cut", () => {
    // The space falls exactly on the limit, so it is dropped along with the rest.
    const overlong = `${"a".repeat(MAX_PLAYER_NAME_LENGTH - 1)} rest`;

    const renamed = renamePlayer(createGame(), "rocket", overlong);

    expect(renamed.playerNames.rocket).toBe("a".repeat(MAX_PLAYER_NAME_LENGTH - 1));
  });

  it("reverts to the default name when nothing is left of the new one", () => {
    const named = renamePlayer(createGame(), "rocket", "Ada");

    for (const empty of ["", " ", "   \t\n "]) {
      expect(renamePlayer(named, "rocket", empty).playerNames.rocket, `for ${JSON.stringify(empty)}`)
        .toBe("Rocket");
    }
  });

  it("keeps a name that is exactly the maximum length", () => {
    const longest = "b".repeat(MAX_PLAYER_NAME_LENGTH);

    expect(renamePlayer(createGame(), "rocket", longest).playerNames.rocket).toBe(longest);
  });
});

describe("serializeGame", () => {
  it("round-trips the Player names", () => {
    const renamed = renamePlayer(renamePlayer(createGame(), "rocket", "Ada"), "asteroid", "Boulder");

    const restored = parseGame(serializeGame(renamed));

    expect(restored).toEqual(renamed);
    expect(restored.playerNames).toEqual({ rocket: "Ada", asteroid: "Boulder" });
  });

  it("round-trips renamed Players without disturbing the Scoreboard", () => {
    const won = play(ROCKET_WIN);

    const restored = parseGame(serializeGame(renamePlayer(won, "rocket", "Ada")));

    expect(restored.playerNames.rocket).toBe("Ada");
    expect(restored.scoreboards).toEqual(won.scoreboards);
    expect(restored.starters).toEqual(won.starters);
  });
});

describe("parseGame", () => {
  it("keeps the stored names", () => {
    const restored = parseGame(storedNames("Ada", "Boulder"));

    expect(restored.playerNames).toEqual({ rocket: "Ada", asteroid: "Boulder" });
  });

  it("tidies and caps a stored name as a rename would", () => {
    const restored = parseGame(storedNames("  Ada   Lovelace  ", "c".repeat(40)));

    expect(restored.playerNames).toEqual({
      rocket: "Ada Lovelace",
      asteroid: "c".repeat(MAX_PLAYER_NAME_LENGTH),
    });
  });

  it("falls back to the default names for stored names that are missing or wrong", () => {
    const badNames: readonly unknown[] = [
      undefined,
      null,
      42,
      "",
      "   ",
      [],
      {},
      { rocket: 7, asteroid: null },
      { rocket: [], asteroid: {} },
    ];

    for (const bad of badNames) {
      const data = JSON.stringify({ playerNames: bad });

      expect(parseGame(data).playerNames, `for ${JSON.stringify(bad)}`).toEqual(
        DEFAULT_PLAYER_NAMES,
      );
    }
  });

  it("falls back to the default names when the stored names are not there at all", () => {
    expect(parseGame("{}").playerNames).toEqual(DEFAULT_PLAYER_NAMES);
    expect(parseGame('{"playerNames":"nope"}').playerNames).toEqual(DEFAULT_PLAYER_NAMES);
  });

  it("keeps one stored name when the other is unusable", () => {
    const restored = parseGame(storedNames("", "Boulder"));

    expect(restored.playerNames).toEqual({ rocket: "Rocket", asteroid: "Boulder" });
  });

  it("never throws, whatever names it is given", () => {
    for (const bad of [undefined, 42, [], {}, { rocket: "Ada" }]) {
      expect(() => parseGame(JSON.stringify({ playerNames: bad }))).not.toThrow();
    }
  });
});
