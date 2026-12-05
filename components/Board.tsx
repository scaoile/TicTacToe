import { useRef, useState, type KeyboardEvent } from "react";
import type { Board as BoardCells, Cell, PlayerNames, Side, WinningLine } from "@/lib/engine";
import { Mark } from "./Marks";

type BoardProps = {
  board: BoardCells;
  /**
   * The Side that places the next Mark, or the Side that won a settled Round. It tints
   * the Board's glow, borders and ghost, and is published as `data-active-side` so the
   * rest of the interface follows it too.
   */
  activeSide: Side;
  /**
   * The name of each Side's Player. A Cell is announced by the name of the Player whose
   * Mark it holds, so the Board speaks the same names as the Scoreboard.
   */
  playerNames: PlayerNames;
  winningLine: WinningLine | null;
  /**
   * Whether the Board is taking a pause, for example while the Computer thinks. A locked
   * Board still announces its Cells but accepts no Mark.
   */
  locked?: boolean;
  onPlaceMark: (cellIndex: number) => void;
};

/** The number of Cells along one edge of the Board. */
const BOARD_SIZE = 3;

/** The four corner brackets of the HUD panel, in clockwise order from the top left. */
const CORNERS = ["tl", "tr", "bl", "br"] as const;

/**
 * Where the centre of each Cell column or row falls in the celebration layer's 0–100 square:
 * three Cells and two gaps fill it, so the outer centres sit about a sixth of the way in.
 */
const CELL_CENTRES = [16, 50, 84] as const;

/**
 * The thrust particles of a Rocket Win, spread along the Winning line as a fraction of the
 * distance from its middle to its end.
 */
const THRUST_PARTICLES = [-0.86, -0.6, -0.34, -0.08, 0.18, 0.44, 0.7, 0.92] as const;

/** The debris of an Asteroid Win, spread the same way, each chunk with its own size. */
const DEBRIS_PARTICLES = [
  { along: -0.88, size: 2.6 },
  { along: -0.64, size: 1.8 },
  { along: -0.4, size: 3.2 },
  { along: -0.16, size: 2.2 },
  { along: 0.1, size: 2.8 },
  { along: 0.34, size: 1.9 },
  { along: 0.58, size: 3 },
  { along: 0.84, size: 2.3 },
] as const;

/**
 * The 3×3 Board: nine Cells, each empty or holding one Mark, framed as a holographic
 * HUD panel.
 *
 * The Board is a single tab stop, and the arrow keys move the focus between its Cells
 * (a roving tabindex), so a keyboard Player reaches all nine Cells without tabbing
 * through them and can still leave the Board with one more Tab. Enter or Space activates
 * the focused Cell, because each Cell is a real button.
 */
export function Board({
  board,
  activeSide,
  playerNames,
  winningLine,
  locked = false,
  onPlaceMark,
}: BoardProps) {
  // A Win ends the Round with Cells still empty; from then on they stop previewing a move.
  const roundIsOver = winningLine !== null;
  // The Side that holds the Winning line, read off the Board itself.
  const winningSide = winningLine === null ? null : board[winningLine[0]];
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
    <div className="board" data-active-side={activeSide} data-locked={locked || undefined}>
      <div className="board__grid" ref={gridRef} role="group" aria-label="Board">
        {board.map((cell, cellIndex) => {
          const isWinningCell = winningLine?.includes(cellIndex) ?? false;
          // An occupied Cell refuses a second Mark, and no Cell takes one once the Round is
          // over. Those Cells stay focusable and labelled, so the Board is still readable.
          const takesMark = cell === null && !roundIsOver && !locked;

          return (
            <button
              key={cellIndex}
              type="button"
              className="cell"
              data-cell={cellIndex}
              data-winning={isWinningCell || undefined}
              tabIndex={cellIndex === tabStop ? 0 : -1}
              aria-label={describeCell(cellIndex, cell, isWinningCell, playerNames)}
              aria-disabled={takesMark ? undefined : true}
              onFocus={() => setTabStop(cellIndex)}
              onKeyDown={(event) => handleCellKeyDown(event, cellIndex)}
              onClick={() => onPlaceMark(cellIndex)}
            >
              {cell !== null ? (
                <Mark side={cell} />
              ) : (
                takesMark && (
                  <span className="cell__ghost" aria-hidden="true">
                    <Mark side={activeSide} />
                  </span>
                )
              )}
            </button>
          );
        })}

        {winningLine !== null && winningSide !== null && (
          <WinCelebration
            // Keyed on the line, so a later Round's Win draws its own laser from scratch.
            key={winningLine.join("-")}
            line={winningLine}
            side={winningSide}
          />
        )}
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

/** The props of the celebration of a Win: its Winning line and the Side that holds it. */
type WinCelebrationProps = {
  line: WinningLine;
  side: Side;
};

/**
 * The celebration of a Win, drawn over the Cells of the Winning line: a laser with the
 * thrust it throws off for Rocket, a shockwave with flying debris for Asteroid. The molten
 * glow of the line itself belongs to app/globals.css, which keys it off the Board's
 * `data-active-side`.
 *
 * The layer is decorative: `aria-hidden`, and taking no pointer events, so it never stands
 * between a Player and the next New Game.
 */
function WinCelebration({ line, side }: WinCelebrationProps) {
  const start = cellCentre(line[0]);
  const end = cellCentre(line[2]);
  // The eight Winning lines all run from their first Cell to their third, so those two
  // centres give the angle and length of the beam.
  const angle = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
  const span = Math.hypot(end.x - start.x, end.y - start.y);
  // The beam overshoots the two outer Cells, so the line looks struck clean through.
  const length = span + 12;

  return (
    <svg
      className={`board__celebration board__celebration--${side}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      {/* Everything is laid out flat and then turned onto the Winning line. */}
      <g transform={`rotate(${angle} 50 50)`}>
        {side === "rocket" ? (
          <>
            <rect
              className="laser__halo"
              x={50 - length / 2}
              y={47.6}
              width={length}
              height={4.8}
              rx={2.4}
            />
            <rect
              className="laser__beam"
              x={50 - length / 2}
              y={49}
              width={length}
              height={2}
              rx={1}
            />
            <g className="laser__burst">
              {THRUST_PARTICLES.map((along, index) => (
                <circle
                  key={along}
                  className="laser__particle"
                  cx={50 + along * span * 0.5}
                  cy={50}
                  r={1.2}
                  // Each puff leaves a beat after the one before it.
                  style={{ animationDelay: `${index * 70}ms` }}
                />
              ))}
            </g>
          </>
        ) : (
          <>
            <ellipse className="asteroid__shockwave" cx={50} cy={50} rx={length / 2} ry={5} />
            <g className="asteroid__burst">
              {DEBRIS_PARTICLES.map(({ along, size }, index) => (
                <rect
                  key={along}
                  className="asteroid__debris"
                  x={50 + along * span * 0.5 - size / 2}
                  y={50 - size / 2}
                  width={size}
                  height={size}
                  rx={size * 0.28}
                  style={{ animationDelay: `${index * 60}ms` }}
                />
              ))}
            </g>
          </>
        )}
      </g>
    </svg>
  );
}

/** Where the centre of a Cell falls in the celebration layer's 0–100 square. */
function cellCentre(cellIndex: number): { x: number; y: number } {
  return {
    x: CELL_CENTRES[cellIndex % BOARD_SIZE],
    y: CELL_CENTRES[Math.floor(cellIndex / BOARD_SIZE)],
  };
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

/**
 * A Cell announced by its row, column and state, e.g. "Row 1, column 2, empty".
 *
 * A Cell holding a Mark is announced by the name of the Player who placed it, because that is
 * what a person reading the Board needs to know, and it is the name the Scoreboard already
 * uses for that Side.
 */
function describeCell(
  cellIndex: number,
  cell: Cell,
  isWinningCell: boolean,
  playerNames: PlayerNames,
): string {
  const row = Math.floor(cellIndex / BOARD_SIZE) + 1;
  const column = (cellIndex % BOARD_SIZE) + 1;
  const state = cell === null ? "empty" : playerNames[cell];
  const winning = isWinningCell ? ", part of the Winning line" : "";
  return `Row ${row}, column ${column}, ${state}${winning}`;
}
