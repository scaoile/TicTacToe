import { useRef, useState, type KeyboardEvent } from "react";
import type { Board as BoardCells, Cell, Side, WinningLine } from "@/lib/engine";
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

/** The number of Cells along one edge of the Board. */
const BOARD_SIZE = 3;

/** The four corner brackets of the HUD panel, in clockwise order from the top left. */
const CORNERS = ["tl", "tr", "bl", "br"] as const;

/**
 * The 3×3 Board: nine Cells, each empty or holding one Mark, framed as a holographic
 * HUD panel.
 *
 * The Board is a single tab stop, and the arrow keys move the focus between its Cells
 * (a roving tabindex), so a keyboard Player reaches all nine Cells without tabbing
 * through them and can still leave the Board with one more Tab. Enter or Space activates
 * the focused Cell, because each Cell is a real button.
 */
export function Board({ board, activeSide, winningLine, onPlaceMark }: BoardProps) {
  // A Win ends the Round with Cells still empty; from then on they stop previewing a move.
  const roundIsOver = winningLine !== null;
  // The Cell that carries tabindex 0, i.e. the one the tab order enters the Board on.
  const [tabStop, setTabStop] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);

  function focusCell(cellIndex: number) {
    setTabStop(cellIndex);
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${cellIndex}"]`)?.focus();
  }

  function handleCellKeyDown(event: KeyboardEvent<HTMLButtonElement>, cellIndex: number) {
    const nextCell = cellAfterKey(cellIndex, event.key);
    // Any other key, Tab included, is left alone: the page keeps its normal tab order.
    if (nextCell === null) return;
    // The arrows and Home/End would otherwise scroll the page.
    event.preventDefault();
    focusCell(nextCell);
  }

  return (
    <div className="board" data-active-side={activeSide}>
      <div className="board__grid" ref={gridRef} role="group" aria-label="Board">
        {board.map((cell, cellIndex) => {
          const isWinningCell = winningLine?.includes(cellIndex) ?? false;
          // An occupied Cell refuses a second Mark, and no Cell takes one once the Round is
          // over. Those Cells stay focusable and labelled, so the Board is still readable.
          const takesMark = cell === null && !roundIsOver;

          return (
            <button
              key={cellIndex}
              type="button"
              className="cell"
              data-cell={cellIndex}
              data-winning={isWinningCell || undefined}
              tabIndex={cellIndex === tabStop ? 0 : -1}
              aria-label={describeCell(cellIndex, cell, isWinningCell)}
              aria-disabled={takesMark ? undefined : true}
              onFocus={() => setTabStop(cellIndex)}
              onKeyDown={(event) => handleCellKeyDown(event, cellIndex)}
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
          );
        })}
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

/**
 * The Cell that an arrow key, Home or End moves the focus to, or null for any other key.
 * Left and right wrap along the Cell's row and up and down wrap along its column, so a key
 * press always lands on a Cell and focus never disappears off an edge.
 */
function cellAfterKey(cellIndex: number, key: string): number | null {
  const row = Math.floor(cellIndex / BOARD_SIZE);
  const column = cellIndex % BOARD_SIZE;

  switch (key) {
    case "ArrowLeft":
      return row * BOARD_SIZE + ((column + BOARD_SIZE - 1) % BOARD_SIZE);
    case "ArrowRight":
      return row * BOARD_SIZE + ((column + 1) % BOARD_SIZE);
    case "ArrowUp":
      return ((row + BOARD_SIZE - 1) % BOARD_SIZE) * BOARD_SIZE + column;
    case "ArrowDown":
      return ((row + 1) % BOARD_SIZE) * BOARD_SIZE + column;
    case "Home":
      return 0;
    case "End":
      return BOARD_SIZE * BOARD_SIZE - 1;
    default:
      return null;
  }
}

/** A Cell announced by its row, column and state, e.g. "Row 1, column 2, empty". */
function describeCell(cellIndex: number, cell: Cell, isWinningCell: boolean): string {
  const row = Math.floor(cellIndex / BOARD_SIZE) + 1;
  const column = (cellIndex % BOARD_SIZE) + 1;
  const state = cell === null ? "empty" : sideName(cell);
  const winning = isWinningCell ? ", part of the Winning line" : "";
  return `Row ${row}, column ${column}, ${state}${winning}`;
}

/** The name of a Side, as its Player sees it. */
function sideName(side: Side): string {
  return side === "rocket" ? "Rocket" : "Asteroid";
}
