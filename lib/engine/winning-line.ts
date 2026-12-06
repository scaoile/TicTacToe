import { BOARD_SIZE, type WinningLine } from "./types";

/** A point in a Board-sized 0–100 square, measured from its top-left corner. */
export type Point = {
  readonly x: number;
  readonly y: number;
};

/**
 * Where the centre of each Cell column or row falls in that square.
 *
 * Three Cells and two gaps fill it exactly, so the outer centres sit about a sixth of the way
 * in. The gap is a fixed fraction of a Cell rather than a fixed size, so the same three
 * positions hold at every width the Board is drawn at.
 */
const CELL_CENTRES = [16, 50, 84] as const;

/** Where the centre of one Cell falls in the square. */
export function cellCentre(cellIndex: number): Point {
  return {
    x: CELL_CENTRES[cellIndex % BOARD_SIZE],
    y: CELL_CENTRES[Math.floor(cellIndex / BOARD_SIZE)],
  };
}

/** The line a Winning line is drawn along: where it starts, ends and turns, and how long it is. */
export type WinningLineGeometry = {
  /** The centre of the first Cell of the line. */
  readonly start: Point;
  /** The centre of the third Cell of the line. */
  readonly end: Point;
  /** The centre of the line itself, which is where it is drawn from. */
  readonly midpoint: Point;
  /** The angle of the line in degrees, measured clockwise from the horizontal. */
  readonly angle: number;  /** The distance from the first Cell's centre to the third's, in square units. */
  readonly span: number;
};

/**
 * The geometry of a Winning line, for the layer that celebrates it.
 *
 * The midpoint is the centre of the line, not the centre of the Board: a top row runs along the
 * first fifth of the square, and drawing it from the Board's centre would strike the beam
 * through the middle row instead.
 */
export function winningLineGeometry(line: WinningLine): WinningLineGeometry {
  const start = cellCentre(line[0]);
  const end = cellCentre(line[2]);

  return {
    start,
    end,
    midpoint: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
    angle: lineAngle(start, end),
    span: Math.hypot(end.x - start.x, end.y - start.y),
  };
}

/**
 * The angle of a line through two points, in degrees, folded to the line's slope rather than its
 * direction: a line drawn from the top right of the square down to the bottom left is the same
 * line as one drawn the other way, and both are -45°.
 */
function lineAngle(start: Point, end: Point): number {
  const angle = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
  if (angle > 90) return angle - 180;

  return angle <= -90 ? angle + 180 : angle;
}
