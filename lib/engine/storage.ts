/**
 * The engine's edge to the browser: the one place a saved Game is read from and written to
 * local storage.
 *
 * The storage it writes through is handed in, so the rules above it stay pure and a test can
 * save into a stand-in that answers, or refuses, exactly as a blocked browser might.
 */
import { createGame } from "./game";
import { parseGame, serializeGame } from "./persistence";
import type { Game } from "./types";

/** The part of the Web Storage API the Game is saved through. */
export type StorageLike = Pick<Storage, "getItem" | "setItem">;

/** The key the Game is saved under. */
export const STORAGE_KEY = "rocket-vs-asteroid.game";

/** The browser's local storage, or null when it is not available. */
export function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    // Reaching local storage can be blocked outright, for example by a browser setting.
    return null;
  }
}

/**
 * The saved Game, or a Game with a fresh Round and clean Scoreboards when nothing usable
 * is saved. Reading is never allowed to break the Game.
 */
export function loadGame(storage: StorageLike | null | undefined): Game {
  if (!storage) return createGame();

  try {
    return parseGame(storage.getItem(STORAGE_KEY));
  } catch {
    return createGame();
  }
}

/**
 * Saves the Game, so that the Scoreboards survive a reload. A failed write is never
 * allowed to break the Game.
 */
export function saveGame(storage: StorageLike | null | undefined, game: Game): void {
  if (!storage) return;

  try {
    storage.setItem(STORAGE_KEY, serializeGame(game));
  } catch {
    // The Game carries on in memory; the Scoreboards just will not survive a reload.
  }
}
