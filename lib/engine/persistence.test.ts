import { describe, expect, it } from "vitest";
import {
  chooseSide,
  createGame,
  parseGame,
  placeMark,
  serializeGame,
  switchMode,
  type Game,
} from "./index";

const CLEAN_SCORES = { rocket: 0, asteroid: 0, draws: 0 };

const CLEAN_SCOREBOARDS = { "two-player": CLEAN_SCORES, "vs-computer": CLEAN_SCORES };

/** Rocket fills the top row while Asteroid answers elsewhere, completing a Win. */
const ROCKET_WIN = [0, 3, 1, 4, 2];

/** Plays the given Cells in order from a new Game, one Mark per turn. */
function play(cellIndices: readonly number[]): Game {
  return cellIndices.reduce<Game>((game, cellIndex) => placeMark(game, cellIndex), createGame());
}

/** Stored data that is unusable in one way or another. */
const BAD_DATA: readonly unknown[] = [
  undefined,
  null,
  "",
  "   ",
  "not json",
  "{",
  "null",
  "[]",
  "42",
  '"a string"',
  42,
  [],
  {},
  { round: "nope", scoreboards: "nope" },
  '{"round":5}',
  '{"round":{"board":[]}}',
  '{"round":{"board":[null,null,null,null,null,null,null,null],"activeSide":"rocket"}}',
  '{"round":{"board":[null,"rocket","rocket","rocket","asteroid","asteroid","asteroid",null,null],"activeSide":"rocket"}}',
  '{"round":{"board":[null,null,null,null,null,null,null,null,null],"activeSide":"moon"}}',
  '{"round":{"board":[null,null,null,null,null,null,null,null,null],"activeSide":"rocket","outcome":"draw"}}',
  '{"round":{"board":[null,null,null,null,null,null,null,null,null],"activeSide":"rocket","outcome":{"status":"win","side":"rocket","line":[0,1,2]}}}',
  '{"round":{"board":[null,null,null,null,null,null,null,null,null],"activeSide":"rocket","outcome":{"status":"win","side":"rocket","line":[0,1]}}}',
  '{"round":{"board":[null,null,null,null,null,null,null,null,null],"activeSide":"rocket","outcome":{"status":"win","side":"rocket","line":[7,8,9]}}}',
  '{"scoreboards":{"two-player":{"rocket":"3","asteroid":-1,"draws":1.5}}}',
  '{"scoreboards":{"two-player":null,"vs-computer":[1,2,3]}}',
  '{"starters":"nope"}',
  '{"starters":5}',
  '{"starters":[]}',
  '{"starters":{"two-player":"moon","vs-computer":null}}',
  '{"playerNames":"nope"}',
  '{"playerNames":{"rocket":7,"asteroid":null}}',
  '{"playerNames":{"rocket":"   ","asteroid":""}}',
];

describe("serializeGame", () => {
  it("writes the Game as text that parses back to the same Game", () => {
    const game = play(ROCKET_WIN);

    const restored = parseGame(serializeGame(game));

    expect(restored).toEqual(game);
  });

  it("round-trips a Game whose Round is still in progress", () => {
    const game = play([4, 0]);

    expect(parseGame(serializeGame(game))).toEqual(game);
  });

  it("round-trips a fresh Game", () => {
    expect(parseGame(serializeGame(createGame()))).toEqual(createGame());
  });
});

describe("parseGame", () => {
  it("falls back to clean defaults for every kind of unusable data", () => {
    for (const data of BAD_DATA) {
      expect(parseGame(data), `for ${JSON.stringify(data)}`).toEqual(createGame());
    }
  });

  it("never throws, whatever it is given", () => {
    for (const data of BAD_DATA) {
      expect(() => parseGame(data)).not.toThrow();
    }
  });

  it("keeps stored Scoreboards and starts a fresh Round when the Round is missing", () => {
    const restored = parseGame(
      '{"scoreboards":{"two-player":{"rocket":2,"asteroid":1,"draws":3}}}',
    );

    expect(restored.scoreboards["two-player"]).toEqual({ rocket: 2, asteroid: 1, draws: 3 });
    expect(restored.scoreboards["vs-computer"]).toEqual(CLEAN_SCORES);
    expect(restored.round).toEqual(createGame().round);
  });

  it("keeps whole, non-negative tallies and zeroes the rest", () => {
    const restored = parseGame(
      '{"scoreboards":{"two-player":{"rocket":4,"asteroid":"2","draws":-1}}}',
    );

    expect(restored.scoreboards["two-player"]).toEqual({ rocket: 4, asteroid: 0, draws: 0 });
  });

  it("reads a Game that is already an object rather than text", () => {
    const game = play(ROCKET_WIN);

    expect(parseGame(JSON.parse(serializeGame(game)))).toEqual(game);
  });

  it("keeps a Win whose Winning line is backed by the Board", () => {
    const stored =
      '{"round":{"board":["rocket","rocket","rocket",null,null,null,null,null,null],' +
      '"activeSide":"asteroid","outcome":{"status":"win","side":"rocket","line":[0,1,2]}},' +
      '"scoreboards":{"two-player":{"rocket":1,"asteroid":0,"draws":0},' +
      '"vs-computer":{"rocket":0,"asteroid":0,"draws":0}}}';

    const restored = parseGame(stored);

    expect(restored.round.outcome).toEqual({ status: "win", side: "rocket", line: [0, 1, 2] });
    expect(restored.scoreboards["two-player"]).toEqual({ rocket: 1, asteroid: 0, draws: 0 });
  });

  it("drops a Mode's Scoreboard that is unusable and keeps the other", () => {
    const restored = parseGame(
      '{"scoreboards":{"two-player":"nope","vs-computer":{"rocket":0,"asteroid":2,"draws":1}}}',
    );

    expect(restored.scoreboards["two-player"]).toEqual(CLEAN_SCORES);
    expect(restored.scoreboards["vs-computer"]).toEqual({ rocket: 0, asteroid: 2, draws: 1 });
  });

  it("ignores stored fields it does not know", () => {
    const game = play(ROCKET_WIN);
    const stored = JSON.stringify({ ...JSON.parse(serializeGame(game)), starship: "enterprise" });

    expect(parseGame(stored)).toEqual(game);
  });

  it("reads the stored Mode and the Side the person plays", () => {
    const game = switchMode(createGame(), "vs-computer");

    const restored = parseGame(serializeGame(chooseSide(game, "asteroid")));

    expect(restored.mode).toBe("vs-computer");
    expect(restored.playerSide).toBe("asteroid");
  });

  it("falls back to Two Player and to Rocket for a Mode or a Side that is not one", () => {
    expect(parseGame('{"mode":"three-player","playerSide":"moon"}')).toEqual(createGame());
    expect(parseGame('{"mode":42,"playerSide":null}')).toEqual(createGame());
  });

  it("opens the fallback Round with the stored Starter of the Game's own Mode", () => {
    const restored = parseGame(
      '{"mode":"vs-computer","starters":{"two-player":"rocket","vs-computer":"asteroid"},"round":"nope"}',
    );

    expect(restored.round.activeSide).toBe("asteroid");
  });

  it("starts from clean Scoreboards rather than filling missing tallies differently", () => {
    expect(parseGame("{}").scoreboards).toEqual(CLEAN_SCOREBOARDS);
  });

  it("round-trips the Starter each Mode reached", () => {
    const game = play(ROCKET_WIN);

    expect(parseGame(serializeGame(game)).starters).toEqual({
      "two-player": "asteroid",
      "vs-computer": "rocket",
    });
  });

  it("keeps each stored Starter and falls back to Rocket for the rest", () => {
    const restored = parseGame('{"starters":{"two-player":"asteroid"}}');

    expect(restored.starters).toEqual({ "two-player": "asteroid", "vs-computer": "rocket" });
  });

  it("drops a Mode's Starter that is not a Side and keeps the other", () => {
    const restored = parseGame('{"starters":{"two-player":"moon","vs-computer":"asteroid"}}');

    expect(restored.starters).toEqual({ "two-player": "rocket", "vs-computer": "asteroid" });
  });

  it("opens the fallback Round with the stored Starter of the Mode being played", () => {
    const restored = parseGame('{"starters":{"two-player":"asteroid"},"round":"nope"}');

    // The fresh Round is opened by that Starter, so it is both the Starter and the active Side.
    expect(restored.round).toEqual({ ...createGame().round, starter: "asteroid", activeSide: "asteroid" });
    expect(restored.round.activeSide).toBe("asteroid");
  });

  it("keeps the Starter the stored Round was opened by", () => {
    const restored = parseGame({
      round: {
        board: ["asteroid", null, null, null, null, null, null, null, null],
        starter: "asteroid",
        activeSide: "rocket",
        outcome: { status: "in-progress" },
      },
    });

    expect(restored.round.starter).toBe("asteroid");
    expect(restored.round.activeSide).toBe("rocket");
  });
});
