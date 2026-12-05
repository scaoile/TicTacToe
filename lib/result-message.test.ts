import { describe, expect, it } from "vitest";
import {
  RESULT_MESSAGES,
  resultKind,
  resultMessage,
  type ResultKind,
  type SettledOutcome,
} from "./result-message";

/** Every settled outcome, beside the kind of result it is. */
const OUTCOMES: readonly { outcome: SettledOutcome; kind: ResultKind }[] = [
  { outcome: { status: "win", side: "rocket", line: [0, 1, 2] }, kind: "rocket-win" },
  { outcome: { status: "win", side: "asteroid", line: [3, 4, 5] }, kind: "asteroid-win" },
  { outcome: { status: "draw" }, kind: "draw" },
];

/** A source of randomness that always returns the same number. */
function always(value: number): () => number {
  return () => value;
}

/** A repeatable source of randomness, so two runs of it can be compared. */
function seeded(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Random values that walk a set of lines from its first to its last. */
function everyIndex(kind: ResultKind): readonly number[] {
  return RESULT_MESSAGES[kind].map((_, index) => index / RESULT_MESSAGES[kind].length);
}

describe("resultMessage", () => {
  it("names the kind of result each outcome is", () => {
    for (const { outcome, kind } of OUTCOMES) {
      expect(resultKind(outcome)).toBe(kind);
    }
  });

  it("returns one of the outcome's own lines", () => {
    for (const { outcome, kind } of OUTCOMES) {
      const ownLines = RESULT_MESSAGES[kind];

      for (const value of [...everyIndex(kind), 0.999, 1]) {
        expect(ownLines).toContain(resultMessage(outcome, always(value)));
      }
    }
  });

  it("never borrows another outcome's line", () => {
    for (const { outcome, kind } of OUTCOMES) {
      const otherLines = OUTCOMES.filter((entry) => entry.kind !== kind).flatMap(
        (entry) => RESULT_MESSAGES[entry.kind],
      );

      for (const value of everyIndex(kind)) {
        expect(otherLines).not.toContain(resultMessage(outcome, always(value)));
      }
    }
  });

  it("picks the line the supplied randomness points at", () => {
    for (const { outcome, kind } of OUTCOMES) {
      const lines = RESULT_MESSAGES[kind];

      expect(resultMessage(outcome, always(0))).toBe(lines[0]);
      expect(resultMessage(outcome, always(0.5))).toBe(lines[Math.floor(lines.length / 2)]);
      expect(resultMessage(outcome, always(0.999))).toBe(lines[lines.length - 1]);
      // The top of the range belongs to the last line rather than to no line at all.
      expect(resultMessage(outcome, always(1))).toBe(lines[lines.length - 1]);
    }
  });

  it("can reach every line of an outcome", () => {
    for (const { outcome, kind } of OUTCOMES) {
      const reached = new Set(everyIndex(kind).map((value) => resultMessage(outcome, always(value))));

      expect(reached.size).toBe(RESULT_MESSAGES[kind].length);
    }
  });

  it("gives identical output for identical input and randomness", () => {
    for (const { outcome, kind } of OUTCOMES) {
      const firstRun = seeded(20251206);
      const secondRun = seeded(20251206);
      const lines = Array.from({ length: 20 }, () => resultMessage(outcome, firstRun));

      expect(lines).toEqual(Array.from({ length: 20 }, () => resultMessage(outcome, secondRun)));
      expect(lines.every((line) => RESULT_MESSAGES[kind].includes(line))).toBe(true);
    }
  });

  it("offers several lines per outcome, reusing none between outcomes", () => {
    const everyLine = Object.values(RESULT_MESSAGES).flat();

    for (const lines of Object.values(RESULT_MESSAGES)) {
      expect(lines.length).toBeGreaterThanOrEqual(3);
    }

    expect(new Set(everyLine).size).toBe(everyLine.length);
  });

  it("gives the Draw the lost-signal flavour", () => {
    expect(RESULT_MESSAGES.draw.every((line) => /signal/i.test(line))).toBe(true);
  });
});
