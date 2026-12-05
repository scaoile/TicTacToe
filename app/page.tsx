"use client";

import { useState } from "react";
import { Board } from "@/components/Board";
import { newGame, placeMark, type GameState, type Side } from "@/lib/engine";

export default function Home() {
  const [state, setState] = useState<GameState>(newGame);

  const winningLine = state.outcome.status === "win" ? state.outcome.line : null;

  return (
    <main>
      <h1>Rocket vs Asteroid</h1>
      <p>{describeRound(state)}</p>
      <Board
        board={state.board}
        winningLine={winningLine}
        onPlaceMark={(cellIndex) => setState((current) => placeMark(current, cellIndex))}
      />
      <button type="button" onClick={() => setState(newGame())}>
        New Game
      </button>
    </main>
  );
}

function sideName(side: Side): string {
  return side === "rocket" ? "Rocket" : "Asteroid";
}

/** Whose turn it is, or how the Round ended. */
function describeRound(state: GameState): string {
  switch (state.outcome.status) {
    case "win":
      return `${sideName(state.outcome.side)} wins`;
    case "draw":
      return "Draw";
    default:
      return `${sideName(state.activeSide)} to move`;
  }
}
