"use client";

import { useEffect, useState } from "react";
import { Board } from "@/components/Board";
import { DifficultySelector } from "@/components/DifficultySelector";
import { LiveRegion } from "@/components/LiveRegion";
import { ModeSelector } from "@/components/ModeSelector";
import { ResultMessage } from "@/components/ResultMessage";
import { Scoreboard } from "@/components/Scoreboard";
import {
  chooseDifficulty,
  chooseSide,
  computerMove,
  createGame,
  isComputerTurn,
  needsModeConfirmation,
  newGame,
  otherSide,
  placeMark,
  resetScores,
  switchMode,
  type Game,
  type GameState,
  type Mode,
  type Side,
} from "@/lib/engine";
import { browserStorage, loadGame, saveGame } from "@/lib/storage";

/** How long the Computer appears to think before its Mark lands. */
const COMPUTER_THINKING_MS = 500;

/** What the person is asked before a Mode switch abandons the Round in progress. */
const MODE_SWITCH_QUESTION =
  "Switching Mode starts a new Round. The Round in progress will be abandoned. Continue?";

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

  // The Computer thinks for half a second before its Mark lands, so that it feels like an
  // opponent rather than an echo of the person's own move. React runs the updater against
  // the latest Game, so a Mark the person placed in the meantime is never overwritten.
  useEffect(() => {
    if (!isComputerTurn(game)) return;

    const timer = setTimeout(() => setGame(playComputerMove), COMPUTER_THINKING_MS);
    return () => clearTimeout(timer);
  }, [game]);

  const round = game.round;
  const starter = game.starters[game.mode];
  const computerSide = otherSide(game.playerSide);
  const winningLine = round.outcome.status === "win" ? round.outcome.line : null;
  // The Side whose accent the interface wears: the winner's once the Round is decided.
  const accentSide = round.outcome.status === "win" ? round.outcome.side : round.activeSide;

  function handleSwitchMode(mode: Mode) {
    if (needsModeConfirmation(game, mode) && !window.confirm(MODE_SWITCH_QUESTION)) return;

    setGame((current) => switchMode(current, mode));
  }

  function handlePlaceMark(cellIndex: number) {
    // The Board is locked on the Computer's turn; this keeps a Mark from landing out of
    // turn even if the click reaches here anyway.
    setGame((current) => (isComputerTurn(current) ? current : placeMark(current, cellIndex)));
  }

  return (
    <main data-outcome={round.outcome.status}>
      <h1>Rocket vs Asteroid</h1>
      <p>
        {describeRound(round)} · Starter: {sideName(starter)}
      </p>
      <LiveRegion message={describeRound(round)} />
      <ModeSelector
        mode={game.mode}
        playerSide={game.playerSide}
        computerSide={computerSide}
        onSwitchMode={handleSwitchMode}
        onChooseSide={(side) => setGame((current) => chooseSide(current, side))}
      />
      {game.mode === "vs-computer" && (
        <DifficultySelector
          difficulty={game.difficulty}
          onChooseDifficulty={(difficulty) =>
            setGame((current) => chooseDifficulty(current, difficulty))
          }
        />
      )}
      <Board
        board={round.board}
        activeSide={accentSide}
        winningLine={winningLine}
        locked={isComputerTurn(game)}
        onPlaceMark={handlePlaceMark}
      />
      {round.outcome.status !== "in-progress" && (
        <ResultMessage outcome={round.outcome} />
      )}
      <button type="button" onClick={() => setGame((current) => newGame(current))}>
        New Game
      </button>
      <Scoreboard
        scores={game.scoreboards[game.mode]}
        mode={game.mode}
        onResetScores={() => setGame((current) => resetScores(current, current.mode))}
      />
    </main>
  );
}

/**
 * The Game after the Computer's move, or the same Game when it is not the Computer's turn.
 *
 * The random source is the browser's own, handed in here so that the engine never reaches for
 * one itself: Easy and Medium consult it, Hard ignores it.
 */
function playComputerMove(game: Game): Game {
  const cellIndex = computerMove(game, Math.random);

  return cellIndex === null ? game : placeMark(game, cellIndex);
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
