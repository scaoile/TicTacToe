import { sideName, type Mode, type Side } from "@/lib/engine";

type ModeSelectorProps = {
  /** The Mode being played. */
  mode: Mode;
  /** The Side the person plays; in vs Computer Mode the Computer takes the other Side. */
  playerSide: Side;
  /** The Side the Computer plays, named in the hint under the person's own choice. */
  computerSide: Side;
  /** Switches Mode. The page asks for a confirmation first when a Round is under way. */
  onSwitchMode: (mode: Mode) => void;
  /** Chooses the Side the person plays in vs Computer Mode. */
  onChooseSide: (side: Side) => void;
};

/** The two Modes, in the order they are offered. */
const MODES: readonly { mode: Mode; label: string }[] = [
  { mode: "two-player", label: "Two Player" },
  { mode: "vs-computer", label: "vs Computer" },
];

/** The two Sides, in the order they are offered. */
const SIDES: readonly Side[] = ["rocket", "asteroid"];

/**
 * The Mode switch, and in vs Computer Mode the choice of the Side the person plays.
 *
 * Both are groups of radio buttons in a fieldset, so each is a single tab stop with its own
 * legend and the arrow keys move between the choices. Styling is a later ticket's business.
 */
export function ModeSelector({
  mode,
  playerSide,
  computerSide,
  onSwitchMode,
  onChooseSide,
}: ModeSelectorProps) {
  return (
    <div className="mode-selector" data-mode={mode}>
      <fieldset className="mode-selector__group">
        {/* The legend names the group for a screen reader without taking a line of its own; the
            span beside the choices is the same word, set inline, so every row starts at the same
            edge as the pills under it. */}
        <legend className="visually-hidden">Mode</legend>
        <span className="mode-selector__legend" aria-hidden="true">
          Mode
        </span>
        {MODES.map((option) => (
          <label key={option.mode} className="mode-selector__option">
            <input
              type="radio"
              name="mode"
              value={option.mode}
              checked={mode === option.mode}
              onChange={() => onSwitchMode(option.mode)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>

      {mode === "vs-computer" && (
        <fieldset className="mode-selector__group">
          <legend className="visually-hidden">Your Side</legend>
          <span className="mode-selector__legend" aria-hidden="true">
            Your Side
          </span>
          {SIDES.map((side) => (
            <label key={side} className="mode-selector__option">
              <input
                type="radio"
                name="playerSide"
                value={side}
                checked={playerSide === side}
                onChange={() => onChooseSide(side)}
              />
              <span>{sideName(side)}</span>
            </label>
          ))}
          <p className="mode-selector__hint">Computer plays {sideName(computerSide)}</p>
        </fieldset>
      )}
    </div>
  );
}
