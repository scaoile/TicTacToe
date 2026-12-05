import type { Side } from "@/lib/engine";

type MarkProps = {
  side: Side;
};

/** A Mark: the illustration of the Side that claimed a Cell. Restyled in a later ticket. */
export function Mark({ side }: MarkProps) {
  return <span data-mark={side}>{side === "rocket" ? "R" : "A"}</span>;
}
