import { useState } from "react";
import type { PlayerNames } from "@/lib/engine";
import {
  resultKind,
  resultLine,
  resultLineIndex,
  type RandomSource,
  type SettledOutcome,
} from "@/lib/result-message";

type ResultMessageProps = {
  /** The outcome that ended the Round: a Win for either Side, or a Draw. */
  outcome: SettledOutcome;
  /** The names the two Players go by, which the chosen line is written over. */
  playerNames: PlayerNames;
  /**
   * Where the choice of line comes from, `Math.random` unless a test supplies its own. Read
   * once, when the readout appears for a settled Round, so the same Round keeps the same line.
   */
  random?: RandomSource;
};

/**
 * How the Round ended, in mission control's voice: a dry one-liner per outcome, in that
 * outcome's accent, naming the Players as they have named themselves. A Draw gets the
 * lost-signal treatment rather than a missing Win, and names nobody.
 *
 * The line is picked once, when the readout appears, and then kept: each completed Round gets
 * its own line, while a redraw for an unrelated reason - a rename, a Reset scores, a change of
 * Difficulty - leaves the line where it was and only refreshes the names in it. A screen reader
 * hears the result from the live region, which is why this is plain visible text and not a
 * second announcement.
 */
export function ResultMessage({
  outcome,
  playerNames,
  random = Math.random,
}: ResultMessageProps) {
  // Chosen on the first render of a settled Round and kept for as long as the readout is on
  // screen, which is until New Game clears the Board.
  const [lineIndex] = useState(() => resultLineIndex(outcome, random));

  return (
    <p className="result-message" data-result={resultKind(outcome)}>
      <span className="result-message__tag">Mission control</span>
      <span className="result-message__line">{resultLine(outcome, lineIndex, playerNames)}</span>
    </p>
  );
}
