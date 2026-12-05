"use client";

import { useEffect, useState } from "react";
import { Board } from "@/components/Board";
import { LiveRegion } from "@/components/LiveRegion";
import { Scoreboard } from "@/components/Scoreboard";
import {
  DEFAULT_MODE,
  createGame,
  newGame,
  placeMark,
  resetScores,
  type Game,
  type GameState,
  type Side,
} from "@/lib/engine";
import { browserStorage, loadGame, saveGame } from "@/lib/storage";

export default function Home() {
  const [game, setGame] = useState<Game>(createGame);
  const [restored, setRestored] = useState(false);

  // The saved Game is restored in the browser only, never during the server render: local
  // storage is an external system, so the restore belongs in an effect rather than in the
  // initial state, which the server would render as clean defaults.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one restore per mount
    setGame(loadGame(browserStorage()));
    setRestored(true);
  }, []);

  // Saving waits for the restore, so that clean defaults never overwrite what was saved.
  useEffect(() => {
    if (!restored) return;
    saveGame(browserStorage(), game);
  }, [restored, game]);

  const round = game.round;
  const starter = game.starters[DEFAULT_MODE];
  const winningLine = round.outcome.status === "win" ? round.outcome.line : null;
  // The Side whose accent the interface wears: the winner's once the Round is decided.
  const accentSide = round.outcome.status === "win" ? round.outcome.side : round.activeSide;

  return (
    <main>
      <h1>Rocket vs Asteroid</h1>
      <p>
        {describeRound(round)} · Starter: {sideName(starter)}
      </p>
      <LiveRegion message={describeRound(round)} />
      <Board
        board={round.board}
        activeSide={accentSide}
        winningLine={winningLine}
        onPlaceMark={(cellIndex) => setGame((current) => placeMark(current, cellIndex))}
      />
      <button type="button" onClick={() => setGame((current) => newGame(current))}>
        New Game
      </button>
      <Scoreboard
        scores={game.scoreboards[DEFAULT_MODE]}
        mode={DEFAULT_MODE}
        onResetScores={() => setGame((current) => resetScores(current, DEFAULT_MODE))}
      />
    </main>
  );
}

function sideName(side: Side): string {
  return side === "rocket" ? "Rocket" : "Asteroid";
}

/** Whose turn it is, or how the Round ended. */
function describeRound(round: GameState): string {
  switch (round.outcome.status) {
    case "win":
      return `${sideName(round.outcome.side)} wins`;
    case "draw":
      return "Draw";
    default:
      return `${sideName(round.activeSide)} to move`;
  }
}
