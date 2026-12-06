import type { Side, WinningLine } from "@/lib/engine";

/** The props of the celebration of a Win: its Winning line and the Side that holds it. */
type WinCelebrationProps = {
  line: WinningLine;
  side: Side;
};

/** The number of Cells along one edge of the Board, which sets the layer's own grid. */
const BOARD_SIZE = 3;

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
 * The celebration of a Win, drawn over the Cells of the Winning line: a laser with the
 * thrust it throws off for Rocket, a shockwave with flying debris for Asteroid. The molten
 * glow of the line itself belongs to app/globals.css, which keys it off the Board's
 * `data-active-side`.
 *
 * The layer is decorative: `aria-hidden`, and taking no pointer events, so it never stands
 * between a Player and the next New Game.
 */
export function WinCelebration({ line, side }: WinCelebrationProps) {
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
