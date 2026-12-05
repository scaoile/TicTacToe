import {
  resultKind,
  resultMessage,
  type RandomSource,
  type SettledOutcome,
} from "@/lib/result-message";

type ResultMessageProps = {
  /** The outcome that ended the Round: a Win for either Side, or a Draw. */
  outcome: SettledOutcome;
  /**
   * Where the choice of line comes from, `Math.random` unless a test supplies its own. Only
   * called while rendering, and the Round is decided by the time this renders, so the server
   * never picks a line the browser then contradicts.
   */
  random?: RandomSource;
};

/**
 * How the Round ended, in mission control's voice: a dry one-liner per outcome, in that
 * outcome's accent. A Draw gets the lost-signal treatment rather than a missing Win.
 *
 * The line is picked on every render, so each result reads fresh. A screen reader hears the
 * result from the live region, which is why this is plain visible text and not a second
 * announcement.
 */
export function ResultMessage({ outcome, random = Math.random }: ResultMessageProps) {
  return (
    <p className="result-message" data-result={resultKind(outcome)}>
      <span className="result-message__tag">Mission control</span>
      <span className="result-message__line">{resultMessage(outcome, random)}</span>
    </p>
  );
}
