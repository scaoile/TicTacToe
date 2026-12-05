import type { Mode, PlayerNames, Scores } from "@/lib/engine";

type ScoreboardProps = {
  scores: Scores;
  mode: Mode;
  /** The name of each Side's Player. Scores stay on the Side, so a rename never moves them. */
  playerNames: PlayerNames;
  onResetScores: () => void;
};

/**
 * The Scoreboard of one Mode: the Wins of each Side under its Player's name, the number of
 * Draws, and the control that clears the tally.
 */
export function Scoreboard({ scores, mode, playerNames, onResetScores }: ScoreboardProps) {
  return (
    <div className="scoreboard" data-mode={mode}>
      <div className="scoreboard__side" data-side="rocket">
        <span className="scoreboard__name">{playerNames.rocket}</span>
        <span className="scoreboard__score">{scores.rocket}</span>
      </div>
      <div className="scoreboard__side" data-side="asteroid">
        <span className="scoreboard__name">{playerNames.asteroid}</span>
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
