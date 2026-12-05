import type { PlayerNames } from "@/lib/engine";
import {
  resultKind,
  resultMessage,
  type RandomSource,
  type SettledOutcome,
} from "@/lib/result-message";

type ResultMessageProps = {
  /** The outcome that ended the Round: a Win for either Side, or a Draw. */
  outcome: SettledOutcome;
  /** The names the two Players go by, which the chosen line is written over. */
  playerNames: PlayerNames;
  /**
   * Where the choice of line comes from, `Math.random` unless a test supplies its own. Only
   * called while rendering, and the Round is decided by the time this renders, so the server
   * never picks a line the browser then contradicts.
   */
  random?: RandomSource;
};

/**
 * How the Round ended, in mission control's voice: a dry one-liner per outcome, in that
 * outcome's accent, naming the Players as they have named themselves. A Draw gets the
 * lost-signal treatment rather than a missing Win, and names nobody.
 *
 * The line is picked on every render, so each result reads fresh. A screen reader hears the
 * result from the live region, which is why this is plain visible text and not a second
 * announcement.
 */
export function ResultMessage({
  outcome,
  playerNames,
  random = Math.random,
}: ResultMessageProps) {
  return (
    <p className="result-message" data-result={resultKind(outcome)}>
      <span className="result-message__tag">Mission control</span>
      <span className="result-message__line">{resultMessage(outcome, playerNames, random)}</span>
    </p>
  );
}
