import type { Mode, Scores, Side } from "@/lib/engine";

type ScoreboardProps = {
  scores: Scores;
  mode: Mode;
  onResetScores: () => void;
};

/**
 * The Scoreboard of one Mode: the Wins of each Side, the number of Draws, and the control
 * that clears the tally. Styled in a later ticket through its class names.
 */
export function Scoreboard({ scores, mode, onResetScores }: ScoreboardProps) {
  return (
    <div className="scoreboard" data-mode={mode}>
      <div className="scoreboard__side" data-side="rocket">
        <span className="scoreboard__name">{sideName("rocket")}</span>
        <span className="scoreboard__score">{scores.rocket}</span>
      </div>
      <div className="scoreboard__side" data-side="asteroid">
        <span className="scoreboard__name">{sideName("asteroid")}</span>
        <span className="scoreboard__score">{scores.asteroid}</span>
      </div>
      <p className="scoreboard__draws">
        Draws <span>{scores.draws}</span>
      </p>
      <button className="scoreboard__reset" type="button" onClick={onResetScores}>
        Reset scores
      </button>
    </div>
  );
}

/** A Side's name, until ticket 08 lets its Player rename it. */
function sideName(side: Side): string {
  return side === "rocket" ? "Rocket" : "Asteroid";
}
