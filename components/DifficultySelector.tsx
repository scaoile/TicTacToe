import type { Difficulty } from "@/lib/engine";

type DifficultySelectorProps = {
  /** The Difficulty the Computer plays at. */
  difficulty: Difficulty;
  /** Chooses how strongly the Computer plays. */
  onChooseDifficulty: (difficulty: Difficulty) => void;
};

/** The three Difficulties, in the order they are offered. */
const DIFFICULTIES: readonly { difficulty: Difficulty; label: string }[] = [
  { difficulty: "easy", label: "Easy" },
  { difficulty: "medium", label: "Medium" },
  { difficulty: "hard", label: "Hard" },
];

/**
 * The choice of how strongly the Computer plays, offered in vs Computer Mode only.
 *
 * It is a group of radio buttons in a fieldset, so it is a single tab stop with its own
 * legend and the arrow keys move between the choices. Styling is a later ticket's business.
 */
export function DifficultySelector({ difficulty, onChooseDifficulty }: DifficultySelectorProps) {
  return (
    <div className="difficulty-selector" data-difficulty={difficulty}>
      <fieldset className="difficulty-selector__group">
        {/* The legend names the group; the span beside the choices shows the same word inline,
            so the row starts at the same edge as the pills under it. */}
        <legend className="visually-hidden">Difficulty</legend>
        <span className="difficulty-selector__legend" aria-hidden="true">
          Difficulty
        </span>
        {DIFFICULTIES.map((option) => (
          <label key={option.difficulty} className="difficulty-selector__option">
            <input
              type="radio"
              name="difficulty"
              value={option.difficulty}
              checked={difficulty === option.difficulty}
              onChange={() => onChooseDifficulty(option.difficulty)}
            />
            <span>{option.label}</span>
          </label>
        ))}
        <p className="difficulty-selector__hint">
          Easy overlooks its chances, Medium takes them, Hard gives none away.
        </p>
      </fieldset>
    </div>
  );
}
