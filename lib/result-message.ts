import type { Outcome } from "./engine";

/**
 * A source of randomness: a function returning a number in [0, 1), the shape of
 * `Math.random`. The caller supplies it, so a test can hand in a fixed one and reach the
 * same line every time.
 */
export type RandomSource = () => number;

/** The outcomes of a settled Round: the three that have a result message of their own. */
export type SettledOutcome = Exclude<Outcome, { status: "in-progress" }>;

/** The three kinds of result a settled Round can have. */
export type ResultKind = "rocket-win" | "asteroid-win" | "draw";

/**
 * The result messages of each kind, in the dry, playful voice of mission control. A Draw
 * is reported as a lost signal, so it reads as an outcome of its own rather than a Win
 * that failed to happen.
 */
export const RESULT_MESSAGES: Readonly<Record<ResultKind, readonly string[]>> = {
  "rocket-win": [
    "Mission control: Rocket holds the line. Thrust nominal, victory confirmed.",
    "Rocket completes the trajectory. Asteroid, we suggest a different orbit.",
    "Three Cells, one clean burn. Mission control is quietly impressed.",
    "Rocket sticks the landing. All other traffic, clear the corridor.",
    "Laser through the middle, no notes. Rocket wins; telemetry looks excellent.",
  ],
  "asteroid-win": [
    "Mission control: Asteroid holds the line. Impact confirmed, dust settling.",
    "Asteroid carves the Winning line. Rocket reports light debris damage.",
    "Three craters, one line. Asteroid wins; Rocket, check your hull.",
    "Asteroid field takes it. Mission control recommends a helmet.",
    "Molten line reported. Asteroid wins; Rocket remains structurally intact.",
  ],
  draw: [
    "Signal lost. All nine Cells occupied, neither Side responding.",
    "Signal lost. Carrier wave flatlined on the ninth Cell.",
    "Draw. The signal holds for nobody. Mission control confirms static.",
    "Signal lost. Mission control stares at a very full Board.",
    "Draw. Signal faded mid-sentence. Nothing further to report.",
  ],
};

/** The kind of result a settled Round's outcome is. */
export function resultKind(outcome: SettledOutcome): ResultKind {
  if (outcome.status === "draw") return "draw";
  return outcome.side === "rocket" ? "rocket-win" : "asteroid-win";
}

/**
 * The result message of a settled Round: one of that outcome's own lines, chosen with the
 * randomness the caller supplies. The choice is the only randomness involved, so the same
 * outcome and the same randomness always give the same line.
 */
export function resultMessage(outcome: SettledOutcome, random: RandomSource): string {
  const lines = RESULT_MESSAGES[resultKind(outcome)];
  // A source at the very top of its range still lands on a line rather than falling off
  // the end of the set.
  const index = Math.min(Math.max(Math.floor(random() * lines.length), 0), lines.length - 1);
  return lines[index];
}
