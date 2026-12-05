import { describe, expect, it } from "vitest";
import { createGame, placeMark, type Game } from "./engine";
import { STORAGE_KEY, loadGame, saveGame, type StorageLike } from "./storage";

/** A stand-in for local storage, backed by a Map. */
function fakeStorage(): StorageLike & { entries: Map<string, string> } {
  const entries = new Map<string, string>();

  return {
    entries,
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
  };
}

/** A stand-in for local storage that refuses every call, as a blocked browser does. */
function blockedStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error("storage is blocked");
    },
    setItem: () => {
      throw new Error("storage is blocked");
    },
  };
}

/** Rocket fills the top row while Asteroid answers elsewhere, completing a Win. */
function wonGame(): Game {
  return [0, 3, 1, 4, 2].reduce<Game>((game, cellIndex) => placeMark(game, cellIndex), createGame());
}

describe("saveGame and loadGame", () => {
  it("restores the Game that was saved", () => {
    const storage = fakeStorage();
    const game = wonGame();

    saveGame(storage, game);

    expect(loadGame(storage)).toEqual(game);
    expect(storage.entries.has(STORAGE_KEY)).toBe(true);
  });

  it("starts a fresh Game when nothing has been saved", () => {
    expect(loadGame(fakeStorage())).toEqual(createGame());
  });

  it("starts a fresh Game when the saved data is unusable", () => {
    const storage = fakeStorage();
    storage.setItem(STORAGE_KEY, "not json");

    expect(loadGame(storage)).toEqual(createGame());
  });

  it("starts a fresh Game when there is no storage at all", () => {
    expect(loadGame(null)).toEqual(createGame());
    expect(loadGame(undefined)).toEqual(createGame());
  });

  it("survives storage that refuses to be read", () => {
    expect(loadGame(blockedStorage())).toEqual(createGame());
  });

  it("survives storage that refuses to be written", () => {
    expect(() => saveGame(blockedStorage(), wonGame())).not.toThrow();
  });

  it("survives a missing storage when saving", () => {
    expect(() => saveGame(null, wonGame())).not.toThrow();
  });
});
