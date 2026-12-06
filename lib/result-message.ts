import { otherSide, type Outcome, type PlayerNames } from "./engine";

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
 * The result messages of each kind, in the dry, playful voice of mission control, written as
 * templates over the two Players' names.
 *
 * `{winner}` is the name of the Player whose Side won the Round and `{other}` is the name of
 * the other Player, so a rename is carried into the copy instead of a Side's name being baked
 * into it. Every Win line names its winner, so a renamed Player always shows up in the
 * message. A Draw is reported as a lost signal and names nobody, so it reads as an outcome of
 * its own rather than a Win that failed to happen.
 */
export const RESULT_MESSAGES: Readonly<Record<ResultKind, readonly string[]>> = {
  "rocket-win": [
    "Mission control: {winner} holds the line. Thrust nominal, victory confirmed.",
    "{winner} completes the trajectory. {other}, we suggest a different orbit.",
    "Three Cells, one clean burn for {winner}. Mission control is quietly impressed.",
    "{winner} sticks the landing. {other}, clear the corridor.",
    "Laser through the middle, no notes. {winner} wins; telemetry looks excellent.",
  ],
  "asteroid-win": [
    "Mission control: {winner} holds the line. Impact confirmed, dust settling.",
    "{winner} carves the Winning line. {other} reports light debris damage.",
    "Three craters, one line. {winner} takes it; {other}, check your hull.",
    "{winner} brings the field down. Mission control recommends a helmet.",
    "Molten line reported. {winner} wins; {other} remains structurally intact.",
  ],
  draw: [
    "Signal lost. All nine Cells occupied, neither Side responding.",
    "Signal lost. Carrier wave flatlined on the ninth Cell.",
    "Draw. The signal holds for nobody. Mission control confirms static.",
    "Signal lost. Mission control stares at a very full Board.",
    "Draw. Signal faded mid-sentence. Nothing further to report.",
  ],
};

/** The names a Win's line is filled with: the Player who won and the Player who did not. */
type LineNames = {
  readonly winner: string;
  readonly other: string;
};

/** The two placeholders a line may carry. */
const PLACEHOLDER = /\{winner\}|\{other\}/g;

/** The kind of result a settled Round's outcome is. */
export function resultKind(outcome: SettledOutcome): ResultKind {
  if (outcome.status === "draw") return "draw";
  return outcome.side === "rocket" ? "rocket-win" : "asteroid-win";
}

/**
 * The result message of a settled Round: one of that outcome's own lines, filled with the
 * names the two Players go by and chosen with the randomness the caller supplies. The choice
 * is the only randomness involved, so the same outcome and the same randomness always give
 * the same line, whatever the names are.
 */
export function resultMessage(
  outcome: SettledOutcome,
  playerNames: PlayerNames,
  random: RandomSource,
): string {
  return resultLine(outcome, resultLineIndex(outcome, random), playerNames);
}

/**
 * Which of the outcome's own lines to read out, chosen with the randomness the caller
 * supplies.
 *
 * The choice is separate from writing the line so that the interface can pick once per Round
 * and keep that line: a redraw for something else, such as a rename or a Reset scores, then
 * changes the names in the line without swapping the line itself under the reader.
 */
export function resultLineIndex(outcome: SettledOutcome, random: RandomSource): number {
  const lines = RESULT_MESSAGES[resultKind(outcome)];
  // A source at the very top of its range still lands on a line rather than falling off
  // the end of the set.
  return Math.min(Math.max(Math.floor(random() * lines.length), 0), lines.length - 1);
}

/** One of the outcome's own lines, at `index`, written over the two Players' names. */
export function resultLine(
  outcome: SettledOutcome,
  index: number,
  playerNames: PlayerNames,
): string {
  const lines = RESULT_MESSAGES[resultKind(outcome)];
  const line = lines[Math.min(Math.max(index, 0), lines.length - 1)];

  return fill(line, lineNames(outcome, playerNames));
}

/**
 * The names a settled outcome's line is filled with. A Draw names nobody, and its lines carry
 * no placeholder to fill.
 */
function lineNames(outcome: SettledOutcome, playerNames: PlayerNames): LineNames {
  if (outcome.status === "draw") return { winner: "", other: "" };

  return {
    winner: playerNames[outcome.side],
    other: playerNames[otherSide(outcome.side)],
  };
}

/**
 * A line with its placeholders replaced by the names they stand for.
 *
 * The replacement is handed over as a function rather than as a string, so a name carrying a
 * `$` is filled in as it is written instead of being read as a replacement pattern.
 */
function fill(template: string, names: LineNames): string {
  return template.replace(PLACEHOLDER, (placeholder) =>
    placeholder === "{winner}" ? names.winner : names.other,
  );
}
