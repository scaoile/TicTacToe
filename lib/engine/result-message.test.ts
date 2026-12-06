import { describe, expect, it } from "vitest";
import {
  RESULT_MESSAGES,
  otherSide,
  resultKind,
  resultLine,
  resultLineIndex,
  type PlayerNames,
  type RandomSource,
  type ResultKind,
  type SettledOutcome,
} from "./index";

/** The names a fresh Game gives the two Players. */
const DEFAULT_NAMES: PlayerNames = { rocket: "Rocket", asteroid: "Asteroid" };

/** Two Players who have renamed themselves, so a filled-in name is unmistakable. */
const RENAMED: PlayerNames = { rocket: "Ada", asteroid: "Boulder" };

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

/**
 * The lines of an outcome as they read once the names are filled in, worked out here rather
 * than by the module under test, so a line that never gets its names is caught.
 */
function linesFor(outcome: SettledOutcome, playerNames: PlayerNames): readonly string[] {
  return RESULT_MESSAGES[resultKind(outcome)].map((line) =>
    fillIn(line, outcome, playerNames),
  );
}

function fillIn(template: string, outcome: SettledOutcome, playerNames: PlayerNames): string {
  if (outcome.status === "draw") return template;

  const winner = playerNames[outcome.side];
  const other = playerNames[otherSide(outcome.side)];

  return template
    .replace(/\{winner\}/g, () => winner)
    .replace(/\{other\}/g, () => other);
}

/**
 * A line read out the way a readout reads one: the outcome's own line is chosen once from the
 * randomness it is handed, and that line is then written over the names. It is the composition
 * every caller of the module makes, so these cases drive both halves at once.
 */
function readLine(
  outcome: SettledOutcome,
  playerNames: PlayerNames,
  random: RandomSource,
): string {
  return resultLine(outcome, resultLineIndex(outcome, random), playerNames);
}

describe("resultKind", () => {
  it("names the kind of result each outcome is", () => {
    for (const { outcome, kind } of OUTCOMES) {
      expect(resultKind(outcome)).toBe(kind);
    }
  });
});

describe("reading a line out", () => {
  it("returns one of the outcome's own lines", () => {
    for (const { outcome, kind } of OUTCOMES) {
      for (const names of [DEFAULT_NAMES, RENAMED]) {
        const ownLines = linesFor(outcome, names);

        for (const value of [...everyIndex(kind), 0.999, 1]) {
          expect(ownLines).toContain(readLine(outcome, names, always(value)));
        }
      }
    }
  });

  it("never borrows another outcome's line", () => {
    for (const { outcome, kind } of OUTCOMES) {
      const otherLines = OUTCOMES.filter((entry) => entry.kind !== kind).flatMap((entry) =>
        linesFor(entry.outcome, RENAMED),
      );

      for (const value of everyIndex(kind)) {
        expect(otherLines).not.toContain(readLine(outcome, RENAMED, always(value)));
      }
    }
  });

  it("picks the line the supplied randomness points at", () => {
    for (const { outcome } of OUTCOMES) {
      const lines = linesFor(outcome, DEFAULT_NAMES);

      expect(readLine(outcome, DEFAULT_NAMES, always(0))).toBe(lines[0]);
      expect(readLine(outcome, DEFAULT_NAMES, always(0.5))).toBe(
        lines[Math.floor(lines.length / 2)],
      );
      expect(readLine(outcome, DEFAULT_NAMES, always(0.999))).toBe(lines[lines.length - 1]);
      // The top of the range belongs to the last line rather than to no line at all.
      expect(readLine(outcome, DEFAULT_NAMES, always(1))).toBe(lines[lines.length - 1]);
    }
  });

  it("can reach every line of an outcome", () => {
    for (const { outcome, kind } of OUTCOMES) {
      const reached = new Set(
        everyIndex(kind).map((value) => readLine(outcome, DEFAULT_NAMES, always(value))),
      );

      expect(reached.size).toBe(RESULT_MESSAGES[kind].length);
    }
  });

  it("gives identical output for identical input and randomness", () => {
    for (const { outcome } of OUTCOMES) {
      const firstRun = seeded(20251206);
      const secondRun = seeded(20251206);
      const lines = Array.from({ length: 20 }, () => readLine(outcome, RENAMED, firstRun));

      expect(lines).toEqual(
        Array.from({ length: 20 }, () => readLine(outcome, RENAMED, secondRun)),
      );
      expect(new Set(lines).size).toBeLessThanOrEqual(RESULT_MESSAGES[resultKind(outcome)].length);
    }
  });

  it("offers five lines per outcome, reusing none between outcomes", () => {
    const everyLine = Object.values(RESULT_MESSAGES).flat();

    for (const lines of Object.values(RESULT_MESSAGES)) {
      expect(lines).toHaveLength(5);
    }

    expect(new Set(everyLine).size).toBe(everyLine.length);
  });

  it("gives the Draw the lost-signal flavour", () => {
    expect(RESULT_MESSAGES.draw.every((line) => /signal/i.test(line))).toBe(true);
  });
});

describe("the names in a result line", () => {
  it("writes a renamed Player into every Win line", () => {
    for (const side of ["rocket", "asteroid"] as const) {
      const win: SettledOutcome = { status: "win", side, line: [0, 1, 2] };

      for (const value of everyIndex(resultKind(win))) {
        const line = readLine(win, RENAMED, always(value));

        expect(line).toContain(RENAMED[side]);
        expect(line).not.toContain(DEFAULT_NAMES[side]);
      }
    }
  });

  it("names each Player by their own name, whichever Side won", () => {
    const rocketWin: SettledOutcome = { status: "win", side: "rocket", line: [0, 1, 2] };
    const asteroidWin: SettledOutcome = { status: "win", side: "asteroid", line: [0, 1, 2] };

    // The second line of each Win names both Players: the winner first, then the other.
    expect(readLine(rocketWin, RENAMED, always(0.25))).toBe(
      "Ada completes the trajectory. Boulder, we suggest a different orbit.",
    );
    expect(readLine(asteroidWin, RENAMED, always(0.25))).toBe(
      "Boulder carves the Winning line. Ada reports light debris damage.",
    );
  });

  it("leaves no placeholder unfilled", () => {
    for (const { outcome, kind } of OUTCOMES) {
      for (const names of [DEFAULT_NAMES, RENAMED]) {
        for (const value of [...everyIndex(kind), 0.999, 1]) {
          expect(readLine(outcome, names, always(value))).not.toMatch(/[{}]/);
        }
      }
    }
  });

  it("names every Win line after its winner, so a rename always shows", () => {
    for (const kind of ["rocket-win", "asteroid-win"] as const) {
      expect(RESULT_MESSAGES[kind].every((line) => line.includes("{winner}"))).toBe(true);
    }
  });

  it("names nobody in a Draw", () => {
    for (const value of everyIndex("draw")) {
      const line = readLine({ status: "draw" }, RENAMED, always(value));

      expect(RESULT_MESSAGES.draw).toContain(line);
      expect(line).not.toContain("Ada");
      expect(line).not.toContain("Boulder");
    }
  });

  it("changes only the name when only the name changes", () => {
    for (const { outcome } of OUTCOMES) {
      for (const value of [0, 0.25, 0.5, 0.75]) {
        const before = linesFor(outcome, DEFAULT_NAMES).indexOf(
          readLine(outcome, DEFAULT_NAMES, always(value)),
        );
        const after = readLine(outcome, RENAMED, always(value));

        expect(after).toBe(linesFor(outcome, RENAMED)[before]);
      }
    }
  });

  it("fills a name that carries a `$` in as written", () => {
    const dollar: PlayerNames = { rocket: "A$&B", asteroid: "C$`D" };
    const win: SettledOutcome = { status: "win", side: "rocket", line: [0, 1, 2] };

    const line = readLine(win, dollar, always(0));

    expect(line).toContain("A$&B");
    expect(line).not.toContain("{winner}");
  });

  it("keeps the same line when only the names change", () => {
    const win: SettledOutcome = { status: "win", side: "rocket", line: [0, 1, 2] };
    // A readout picks its line once and then redraws: the index holds, the names refresh.
    const index = resultLineIndex(win, always(0.5));
    const before = resultLine(win, index, DEFAULT_NAMES);
    const after = resultLine(win, index, RENAMED);

    expect(resultLine(win, index, DEFAULT_NAMES)).toBe(before);
    expect(after).not.toBe(before);
    expect(after).toBe(before.replace(DEFAULT_NAMES.rocket, RENAMED.rocket));
  });

  it("keeps a line index inside the outcome's own set whatever it is given", () => {
    const win: SettledOutcome = { status: "win", side: "asteroid", line: [0, 1, 2] };
    const lines = RESULT_MESSAGES["asteroid-win"];

    expect(resultLineIndex(win, always(1))).toBe(lines.length - 1);
    expect(resultLine(win, -5, DEFAULT_NAMES)).toContain(DEFAULT_NAMES.asteroid);
    expect(resultLine(win, 99, DEFAULT_NAMES)).toContain(DEFAULT_NAMES.asteroid);
    expect(resultLine(win, 99, DEFAULT_NAMES)).toContain(DEFAULT_NAMES.rocket);
  });
});
