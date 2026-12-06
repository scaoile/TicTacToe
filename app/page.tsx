"use client";

import { useEffect, useRef, useState } from "react";
import { Board } from "@/components/Board";
import { DifficultySelector } from "@/components/DifficultySelector";
import { EditableName } from "@/components/EditableName";
import { LiveRegion } from "@/components/LiveRegion";
import { ModeSelector } from "@/components/ModeSelector";
import { ResultMessage } from "@/components/ResultMessage";
import { Scoreboard } from "@/components/Scoreboard";
import { SoundToggle } from "@/components/SoundToggle";
import { useSound } from "@/components/useSound";
import {
  browserStorage,
  chooseDifficulty,
  chooseSide,
  computerMove,
  createGame,
  isComputerTurn,
  loadGame,
  needsModeConfirmation,
  needsSideConfirmation,
  newGame,
  otherSide,
  placeMark,
  renamePlayer,
  resetScores,
  saveGame,
  switchMode,
  type Difficulty,
  type Game,
  type Mode,
  type PlayerNames,
  type Round,
  type Side,
} from "@/lib/engine";

/** How long the Computer appears to think before its Mark lands. */
const COMPUTER_THINKING_MS = 500;

/** What the person switches, as the question about abandoning the Round names it. */
type SwitchName = "Mode" | "Side";

/** The half of that question both switches ask in the same words: what the switch costs. */
const ABANDONED_ROUND_WARNING = "The Round in progress will be abandoned. Continue?";

/** What the person is asked before a switch abandons the Round in progress. */
function abandonRoundQuestion(switchName: SwitchName): string {
  return `Switching ${switchName} starts a new Round. ${ABANDONED_ROUND_WARNING}`;
}

export default function Home() {
  const [game, setGame] = useState<Game>(createGame);
  const [restored, setRestored] = useState(false);
  const {
    enabled: soundOn,
    supported: soundSupported,
    play: playSound,
    toggle: toggleSound,
  } = useSound();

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
  // the latest Game, so a Mark the person placed in the meantime is never overwritten. Its
  // Side is read before the wait, because by the time the Mark lands the Round has moved on.
  useEffect(() => {
    if (!isComputerTurn(game)) return;

    const computerMark = game.round.activeSide;
    const timer = setTimeout(() => {
      playSound(computerMark);
      setGame(playComputerMove);
    }, COMPUTER_THINKING_MS);
    return () => clearTimeout(timer);
  }, [game, playSound]);

  const round = game.round;
  const starter = round.starter;
  const computerSide = otherSide(game.playerSide);
  const winningLine = round.outcome.status === "win" ? round.outcome.line : null;
  // The Side whose accent the interface wears: the winner's once the Round is decided.
  const accentSide = round.outcome.status === "win" ? round.outcome.side : round.activeSide;

  // A settled Round is heard once, as it settles. Nothing is played for the restore of a Round
  // that was already settled when the page opened: that result is being remembered, not reached.
  const armed = useRef(false);
  const wasSettled = useRef(false);
  useEffect(() => {
    const settledNow = round.outcome.status !== "in-progress";

    if (!armed.current) {
      armed.current = restored;
      wasSettled.current = settledNow;
      return;
    }

    if (settledNow && !wasSettled.current) {
      playSound(round.outcome.status === "win" ? "win" : "draw");
    }

    wasSettled.current = settledNow;
  }, [restored, round.outcome.status, playSound]);

  /**
   * Both switches start a fresh Round, so both go through here: the person is asked first when
   * the switch would abandon a started Round. The question still names what is being switched,
   * because a Mode and a Side are two different things to the person choosing.
   */
  function handleSwitch(
    switchName: SwitchName,
    needsConfirmation: boolean,
    switchGame: (game: Game) => Game,
  ) {
    if (needsConfirmation && !window.confirm(abandonRoundQuestion(switchName))) return;

    playSound("ui");
    setGame(switchGame);
  }

  function handleSwitchMode(mode: Mode) {
    handleSwitch("Mode", needsModeConfirmation(game, mode), (current) =>
      switchMode(current, mode),
    );
  }

  function handleChooseSide(side: Side) {
    handleSwitch("Side", needsSideConfirmation(game, side), (current) =>
      chooseSide(current, side),
    );
  }

  function handlePlaceMark(cellIndex: number) {
    // A Cell that will not take a Mark says nothing: the Board also refuses the Mark below, but
    // a click that lands on a taken Cell should not sound like a move.
    if (isComputerTurn(game) || round.outcome.status !== "in-progress") return;
    if (round.board[cellIndex] !== null) return;

    // The Mark belongs to the Side that is about to place it, which is the Side to move.
    playSound(round.activeSide);
    // The Board is locked on the Computer's turn; this keeps a Mark from landing out of
    // turn even if the click reaches here anyway.
    setGame((current) => (isComputerTurn(current) ? current : placeMark(current, cellIndex)));
  }

  function handleNewGame() {
    playSound("ui");
    setGame((current) => newGame(current));
  }

  function handleChooseDifficulty(difficulty: Difficulty) {
    playSound("ui");
    setGame((current) => chooseDifficulty(current, difficulty));
  }

  function handleRename(side: Side, name: string) {
    setGame((current) => renamePlayer(current, side, name));
  }

  return (
    <main data-outcome={round.outcome.status}>
      <h1>Rocket vs Asteroid</h1>
      <p>
        {describeRound(round, game.playerNames)} · Starter: {game.playerNames[starter]}
      </p>
      {/* The Board's slot: it takes the height the bands around it leave, so the game stays on
          one screen at every size. */}
      <div className="stage">
        <Board
          board={round.board}
          activeSide={accentSide}
          playerNames={game.playerNames}
          winningLine={winningLine}
          locked={isComputerTurn(game)}
          onPlaceMark={handlePlaceMark}
        />
      </div>
      {/* Everything that is not the Board: setting up the Round, and reading it back. On a wide
          screen this is the rail beside the Board; on a phone it sits under it. */}
      <div className="rail">
        <div className="editable-names" role="group" aria-label="Player names">
          <EditableName
            side="rocket"
            name={game.playerNames.rocket}
            onRename={(name) => handleRename("rocket", name)}
          />
          <EditableName
            side="asteroid"
            name={game.playerNames.asteroid}
            onRename={(name) => handleRename("asteroid", name)}
          />
        </div>
        <LiveRegion message={describeRound(round, game.playerNames)} />
        <ModeSelector
          mode={game.mode}
          playerSide={game.playerSide}
          computerSide={computerSide}
          onSwitchMode={handleSwitchMode}
          onChooseSide={handleChooseSide}
        />
        {game.mode === "vs-computer" && (
          <DifficultySelector
            difficulty={game.difficulty}
            onChooseDifficulty={handleChooseDifficulty}
          />
        )}
        {round.outcome.status !== "in-progress" && (
          <ResultMessage outcome={round.outcome} playerNames={game.playerNames} />
        )}
        <div className="rail__actions">
          <button type="button" onClick={handleNewGame}>
            New Game
          </button>
          {/* A browser that cannot play the game's audio gets no switch for it, rather than a
              control that does nothing. */}
          {soundSupported && <SoundToggle enabled={soundOn} onToggle={toggleSound} />}
        </div>
        <Scoreboard
          scores={game.scoreboards[game.mode]}
          mode={game.mode}
          playerNames={game.playerNames}
          onResetScores={() => setGame((current) => resetScores(current, current.mode))}
        />
      </div>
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

/** Whose turn it is, or how the Round ended, in the names the two Players go by. */
function describeRound(round: Round, playerNames: PlayerNames): string {
  switch (round.outcome.status) {
    case "win":
      return `${playerNames[round.outcome.side]} wins`;
    case "draw":
      return "Draw";
    default:
      return `${playerNames[round.activeSide]} to move`;
  }
}
