import type { Board as BoardCells, Side, WinningLine } from "@/lib/engine";
import { Mark } from "./Marks";

type BoardProps = {
  board: BoardCells;
  /**
   * The Side that places the next Mark, or the Side that won a settled Round. It tints
   * the Board's glow, borders and ghost, and is published as `data-active-side` so the
   * rest of the interface follows it too.
   */
  activeSide: Side;
  winningLine: WinningLine | null;
  onPlaceMark: (cellIndex: number) => void;
};

/** The four corner brackets of the HUD panel, in clockwise order from the top left. */
const CORNERS = ["tl", "tr", "bl", "br"] as const;

/**
 * The 3×3 Board: nine Cells, each empty or holding one Mark, framed as a holographic
 * HUD panel.
 */
export function Board({ board, activeSide, winningLine, onPlaceMark }: BoardProps) {
  // A Win ends the Round with Cells still empty; from then on they stop previewing a move.
  const roundIsOver = winningLine !== null;

  return (
    <div className="board" data-active-side={activeSide}>
      <div className="board__grid">
        {board.map((cell, cellIndex) => (
          <button
            key={cellIndex}
            type="button"
            className="cell"
            data-cell={cellIndex}
            data-winning={winningLine?.includes(cellIndex) || undefined}
            onClick={() => onPlaceMark(cellIndex)}
          >
            {cell !== null ? (
              <Mark side={cell} />
            ) : (
              !roundIsOver && (
                <span className="cell__ghost" aria-hidden="true">
                  <Mark side={activeSide} />
                </span>
              )
            )}
          </button>
        ))}
      </div>

      {CORNERS.map((corner) => (
        <span
          key={corner}
          className={`board__corner board__corner--${corner}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
