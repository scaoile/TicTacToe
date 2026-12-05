type LiveRegionProps = {
  /** What to announce: whose turn it is, or how the Round ended. */
  message: string;
};

/**
 * The polite live region that announces whose turn it is and the result of each Round.
 *
 * It is visually hidden, since it exists for screen readers only. A polite region waits for
 * the reader to finish its current sentence, so it never interrupts a Player mid-Cell, and
 * `role="status"` announces the message whenever it changes. Change the message on every
 * turn and every result — including a repeat, such as two Asteroid Wins in a row, which needs
 * its own wording, since a repeated identical string is not re-announced.
 */
export function LiveRegion({ message }: LiveRegionProps) {
  return (
    <div className="live-region" role="status">
      {message}
    </div>
  );
}
