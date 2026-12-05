import type { Board as BoardCells, WinningLine } from "@/lib/engine";
import { Mark } from "./Marks";

type BoardProps = {
  board: BoardCells;
  winningLine: WinningLine | null;
  onPlaceMark: (cellIndex: number) => void;
};

/** The 3×3 Board: nine Cells, each empty or holding one Mark. */
export function Board({ board, winningLine, onPlaceMark }: BoardProps) {
  return (
    <div className="grid grid-cols-3">
      {board.map((cell, cellIndex) => (
        <button
          key={cellIndex}
          type="button"
          data-cell={cellIndex}
          data-winning={winningLine?.includes(cellIndex) || undefined}
          onClick={() => onPlaceMark(cellIndex)}
        >
          {cell !== null && <Mark side={cell} />}
        </button>
      ))}
    </div>
  );
}
