"use client";

type SoundToggleProps = {
  /** Whether the game is making a noise. */
  enabled: boolean;
  onToggle: () => void;
};

/**
 * The switch that silences the game.
 *
 * It is a toggle button rather than two buttons, so its state is carried by `aria-pressed` and
 * announced as such; the words beside it say the same thing to a person reading the screen, and
 * they are part of the name rather than hidden from it, so saying "sound off" out loud still
 * finds the control.
 */
export function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  return (
    <button type="button" className="sound-toggle" aria-pressed={enabled} onClick={onToggle}>
      Sound <span className="sound-toggle__state">{enabled ? "on" : "off"}</span>
    </button>
  );
}
