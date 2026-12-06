import { winningLineGeometry, type Side, type WinningLine } from "@/lib/engine";

/** The props of the celebration of a Win: its Winning line and the Side that holds it. */
type WinCelebrationProps = {
  line: WinningLine;
  side: Side;
};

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
 * The celebration of a Win, drawn over the Cells of the Winning line: a laser with the thrust it
 * throws off for Rocket, a shockwave with flying debris for Asteroid. The molten glow of the line
 * itself belongs to app/globals.css, which keys it off the Board's `data-active-side`.
 *
 * The layer is decorative: `aria-hidden`, and taking no pointer events, so it never stands
 * between a Player and the next New Game.
 */
export function WinCelebration({ line, side }: WinCelebrationProps) {
  const { midpoint, angle, span } = winningLineGeometry(line);
  // The beam overshoots the two outer Cells, so the line looks struck clean through.
  const length = span + 12;

  return (
    <svg
      className={`board__celebration board__celebration--${side}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      {/* Laid out flat along its own axis, then moved onto the middle of the Winning line and
          turned onto it. Drawing it from the middle of the Board instead would put the beam
          through the middle row or column whichever line won. */}
      <g transform={`translate(${midpoint.x} ${midpoint.y}) rotate(${angle})`}>
        {side === "rocket" ? (
          <>
            <rect
              className="laser__halo"
              x={-length / 2}
              y={-2.4}
              width={length}
              height={4.8}
              rx={2.4}
            />
            <rect
              className="laser__beam"
              x={-length / 2}
              y={-1}
              width={length}
              height={2}
              rx={1}
            />
            <g className="laser__burst">
              {THRUST_PARTICLES.map((along, index) => (
                <circle
                  key={along}
                  className="laser__particle"
                  cx={along * span * 0.5}
                  cy={0}
                  r={1.2}
                  // Each puff leaves a beat after the one before it.
                  style={{ animationDelay: `${index * 70}ms` }}
                />
              ))}
            </g>
          </>
        ) : (
          <>
            <ellipse className="asteroid__shockwave" cx={0} cy={0} rx={length / 2} ry={5} />
            <g className="asteroid__burst">
              {DEBRIS_PARTICLES.map(({ along, size }, index) => (
                <rect
                  key={along}
                  className="asteroid__debris"
                  x={along * span * 0.5 - size / 2}
                  y={-size / 2}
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
