import { useId, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { MAX_PLAYER_NAME_LENGTH, sideName, type Side } from "@/lib/engine";

type EditableNameProps = {
  /** The Side whose Player is being named. It picks the label and the accent. */
  side: Side;
  /** The Player name in the Game: the name the field shows whenever it is not being edited. */
  name: string;
  /** Hands the typed name to the Game, which tidies it and takes it as the Player's name. */
  onRename: (name: string) => void;
};

/**
 * One Side's Player name, edited where it is shown.
 *
 * The field carries the keystrokes itself and only hands a name over when it is done, so a
 * name is never cut short or bounced back mid-word while it is being typed: Enter or leaving
 * the field commits it, Escape throws the typing away and shows the name the Game still holds.
 * The Game is the only authority on what a name is worth — trimming, capping and the fallback
 * to the default all happen there, and the field follows whatever comes back.
 */
export function EditableName({ side, name, onRename }: EditableNameProps) {
  // The name being typed, or null while the field is showing the name the Game holds.
  const [draft, setDraft] = useState<string | null>(null);
  const id = useId();
  // The Side names the field, and the input carries the fuller name for a screen reader: the
  // visible label has to stay short enough to leave the name itself room on a phone.
  const sideLabel = sideName(side);
  const label = `${sideLabel} name`;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setDraft(event.target.value);
  }

  function commit() {
    const typed = draft;
    setDraft(null);
    if (typed === null) return;

    onRename(typed);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      // The name the Game holds stays as it is, and the field goes back to showing it.
      setDraft(null);
    }
  }

  return (
    <div className="editable-name" data-side={side}>
      <label className="editable-name__label" htmlFor={id}>
        {sideLabel}
      </label>
      <input
        id={id}
        className="editable-name__input"
        type="text"
        aria-label={label}
        // The limit is enforced as the name is typed, so nothing is typed only to be cut off.
        maxLength={MAX_PLAYER_NAME_LENGTH}
        value={draft ?? name}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        onChange={handleChange}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
