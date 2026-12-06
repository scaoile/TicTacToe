import { describe, expect, it } from "vitest";
import { BOARD_SIZE, cellCentre, winningLineGeometry, type WinningLine } from ".";

/** Every Winning line of a 3×3 Board, named as the rules see it. */
const LINES: readonly { readonly name: string; readonly line: WinningLine }[] = [
  { name: "the top row", line: [0, 1, 2] },
  { name: "the middle row", line: [3, 4, 5] },
  { name: "the bottom row", line: [6, 7, 8] },
  { name: "the left column", line: [0, 3, 6] },
  { name: "the middle column", line: [1, 4, 7] },
  { name: "the right column", line: [2, 5, 8] },
  { name: "the falling diagonal", line: [0, 4, 8] },
  { name: "the rising diagonal", line: [2, 4, 6] },
];

/** Where the centre of each of the three Cells of a line falls in the square. */
const centres = ({ line }: (typeof LINES)[number]) => line.map(cellCentre);

describe("cellCentre", () => {
  it("puts the outer Cells about a sixth of the way in, and the middle Cell dead centre", () => {
    // Three Cells and two gaps fill the square, so the centres spread evenly through it.
    expect(cellCentre(0)).toEqual({ x: 16, y: 16 });
    expect(cellCentre(1)).toEqual({ x: 50, y: 16 });
    expect(cellCentre(4)).toEqual({ x: 50, y: 50 });
    expect(cellCentre(8)).toEqual({ x: 84, y: 84 });
  });

  it("reads a Cell index as a row and a column, in reading order", () => {
    expect(cellCentre(3)).toEqual({ x: 16, y: 50 });
    expect(cellCentre(5)).toEqual({ x: 84, y: 50 });
    expect(cellCentre(6)).toEqual({ x: 16, y: 84 });
  });

  it("places every Cell of the Board inside the square", () => {
    for (let cellIndex = 0; cellIndex < BOARD_SIZE * BOARD_SIZE; cellIndex += 1) {
      const centre = cellCentre(cellIndex);
      expect(centre.x).toBeGreaterThan(0);
      expect(centre.x).toBeLessThan(100);
      expect(centre.y).toBeGreaterThan(0);
      expect(centre.y).toBeLessThan(100);
    }
  });
});

describe("winningLineGeometry", () => {
  it.each(LINES)("runs $name from its first Cell to its third", ({ line }) => {
    const geometry = winningLineGeometry(line);

    expect(geometry.start).toEqual(cellCentre(line[0]));
    expect(geometry.end).toEqual(cellCentre(line[2]));
  });

  it.each(LINES)("centres $name on the middle of its own three Cells", (named) => {
    const geometry = winningLineGeometry(named.line);
    const [first, middle, third] = centres(named);

    // The whole point: the line is drawn from its own centre, not the Board's. For the top row
    // that is a sixth of the way down the square, not the middle of it.
    expect(geometry.midpoint.x).toBeCloseTo((first.x + middle.x + third.x) / 3);
    expect(geometry.midpoint.y).toBeCloseTo((first.y + middle.y + third.y) / 3);
  });

  it.each(LINES)("lays $name halfway between its first and third Cell", ({ line }) => {
    const geometry = winningLineGeometry(line);
    const start = cellCentre(line[0]);
    const end = cellCentre(line[2]);

    expect(geometry.midpoint.x).toBeCloseTo((start.x + end.x) / 2);
    expect(geometry.midpoint.y).toBeCloseTo((start.y + end.y) / 2);
  });

  it.each(LINES)("measures $name across the square of its two ends", ({ line }) => {
    const geometry = winningLineGeometry(line);
    const start = cellCentre(line[0]);
    const end = cellCentre(line[2]);

    expect(geometry.span).toBeCloseTo(Math.hypot(end.x - start.x, end.y - start.y));
  });

  it.each(LINES.filter(({ name }) => name.endsWith("row")))(
    "draws $name flat, at that row's own height",
    ({ line }) => {
      const geometry = winningLineGeometry(line);
      const row = Math.floor(line[0] / BOARD_SIZE);

      expect(geometry.angle).toBeCloseTo(0);
      expect(geometry.midpoint.y).toBeCloseTo(cellCentre(line[0]).y);
      expect(geometry.midpoint.x).toBeCloseTo(50);
      // A row's centre sits a third of the way down each Cell row, never on the Board's centre.
      expect(geometry.midpoint.y).toBeCloseTo([16, 50, 84][row]);
    },
  );

  it.each(LINES.filter(({ name }) => name.endsWith("column")))(
    "draws $name upright, at that column's own width",
    ({ line }) => {
      const geometry = winningLineGeometry(line);
      const column = line[0] % BOARD_SIZE;

      expect(Math.abs(geometry.angle)).toBeCloseTo(90);
      expect(geometry.midpoint.x).toBeCloseTo(cellCentre(line[0]).x);
      expect(geometry.midpoint.y).toBeCloseTo(50);
      expect(geometry.midpoint.x).toBeCloseTo([16, 50, 84][column]);
    },
  );

  it("draws the falling diagonal at 45° through the centre of the Board", () => {
    const geometry = winningLineGeometry([0, 4, 8]);

    expect(geometry.angle).toBeCloseTo(45);
    expect(geometry.midpoint).toEqual({ x: 50, y: 50 });
  });

  it("draws the rising diagonal at -45°, because it climbs from left to right", () => {
    const geometry = winningLineGeometry([2, 4, 6]);

    expect(geometry.angle).toBeCloseTo(-45);
    expect(geometry.midpoint).toEqual({ x: 50, y: 50 });
  });

  it("gives a diagonal a longer span than a row", () => {
    expect(winningLineGeometry([0, 4, 8]).span).toBeCloseTo(
      winningLineGeometry([0, 1, 2]).span * Math.SQRT2,
    );
  });

  it.each(LINES)("keeps both ends of $name inside the square it is drawn in", ({ line }) => {
    const { start, end } = winningLineGeometry(line);

    for (const point of [start, end]) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(100);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(100);
    }
  });
});
