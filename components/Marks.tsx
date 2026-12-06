import type { Side } from "@/lib/engine";

type MarkProps = {
  side: Side;
};

/**
 * A Mark: the illustration of the Side that claimed a Cell.
 *
 * Both illustrations are hand-authored vector art with gradient shading, so they scale
 * with their Cell and stay crisp on any screen. Each Mark carries its own gradients;
 * the ids repeat across instances, and because every copy is identical the first one in
 * the document paints them all — that keeps the component free of hooks.
 */
export function Mark({ side }: MarkProps) {
  return side === "rocket" ? <RocketMark /> : <AsteroidMark />;
}

/** The Rocket: brushed-metal hull, cyan porthole and a flickering engine flame. */
function RocketMark() {
  // A Mark is identified by its outline, so every silhouette edge carries a rim that holds
  // 3:1 against the Cell it sits in. The shading inside the outline is depth rather than an
  // edge and stays as the art painted it. The width keeps the edge a line rather than a
  // sub-pixel smudge at Cell size.
  const rim = { stroke: "#8899ad", strokeWidth: 1.5, strokeLinejoin: "round" } as const;

  return (
    <svg
      className="mark mark--rocket"
      data-mark="rocket"
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rva-rocket-shell" x1="0.08" y1="0" x2="0.92" y2="1">
          <stop offset="0" stopColor="#566476" />
          <stop offset="0.16" stopColor="#c3d1e2" />
          <stop offset="0.36" stopColor="#ffffff" />
          <stop offset="0.58" stopColor="#aebdcd" />
          <stop offset="0.82" stopColor="#6a7789" />
          <stop offset="1" stopColor="#333d4d" />
        </linearGradient>
        <linearGradient id="rva-rocket-nose" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#fff8f2" />
          <stop offset="0.45" stopColor="#e9effb" />
          <stop offset="1" stopColor="#9aa8bd" />
        </linearGradient>
        <linearGradient id="rva-rocket-fin" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#ff8a6b" />
          <stop offset="0.5" stopColor="#e8473c" />
          <stop offset="1" stopColor="#8e1d1a" />
        </linearGradient>
        <linearGradient id="rva-rocket-fin-shade" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c23a33" />
          <stop offset="1" stopColor="#5e1211" />
        </linearGradient>
        <linearGradient id="rva-rocket-nozzle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1c2330" />
          <stop offset="0.4" stopColor="#6b7789" />
          <stop offset="0.62" stopColor="#9aa7ba" />
          <stop offset="1" stopColor="#212832" />
        </linearGradient>
        <radialGradient id="rva-rocket-glass" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e8feff" />
          <stop offset="0.35" stopColor="#5ee8ff" />
          <stop offset="0.75" stopColor="#0b7f9e" />
          <stop offset="1" stopColor="#04303f" />
        </radialGradient>
        <radialGradient id="rva-rocket-glow" cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#bff8ff" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#ffe0a3" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rva-rocket-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a0" />
          <stop offset="0.28" stopColor="#ffab4d" />
          <stop offset="0.7" stopColor="#ff6a2a" />
          <stop offset="1" stopColor="#ff3d00" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="rva-rocket-core" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#9df3ff" />
          <stop offset="1" stopColor="#2fd2f0" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* The hot wash the engine throws onto the exhaust. */}
      <ellipse
        className="mark__engine-glow"
        cx="50"
        cy="92"
        rx="9"
        ry="11"
        fill="url(#rva-rocket-glow)"
      />

      <g className="mark__flame">
        <path
          d="M50 84.5 C44.4 89.5 43.2 95.6 46.6 99.6 C47.8 97.2 48.8 95.8 50 94.2 C51.2 95.8 52.2 97.2 53.4 99.6 C56.8 95.6 55.6 89.5 50 84.5 Z"
          fill="url(#rva-rocket-flame)"
        />
        <path
          d="M50 86.8 C47.2 89.6 46.4 93.2 48.2 96.2 C49 94.8 49.4 94 50 93.2 C50.6 94 51 94.8 51.8 96.2 C53.6 93.2 52.8 89.6 50 86.8 Z"
          fill="url(#rva-rocket-core)"
        />
      </g>

      {/* Fins sit behind the hull, one lit and one in shadow. */}
      <path
        d="M35 52 C28.6 58.6 23.4 68.4 21.4 77.6 C26.2 76.4 31.4 73 35 68.6 Z"
        fill="url(#rva-rocket-fin)"
        {...rim}
      />
      <path
        d="M65 52 C71.4 58.6 76.6 68.4 78.6 77.6 C73.8 76.4 68.6 73 65 68.6 Z"
        fill="url(#rva-rocket-fin-shade)"
        {...rim}
      />

      <path
        d="M43.5 76.4 L56.5 76.4 L53.2 84.6 L46.8 84.6 Z"
        fill="url(#rva-rocket-nozzle)"
        {...rim}
      />
      <path d="M45.6 79.4 L54.4 79.4 L53.2 82 L46.8 82 Z" fill="#0b1018" opacity="0.55" />

      <path
        d="M50 5 C57.6 12.2 64 22.4 65.4 34.6 L65.4 68.4 C65.4 74.6 61 78.6 55.4 78.6 L44.6 78.6 C39 78.6 34.6 74.6 34.6 68.4 L34.6 34.6 C36 22.4 42.4 12.2 50 5 Z"
        fill="url(#rva-rocket-shell)"
        {...rim}
      />
      <path
        d="M50 5 C56.4 11.4 61.8 20.4 64.1 30.4 L35.9 30.4 C38.2 20.4 43.6 11.4 50 5 Z"
        fill="url(#rva-rocket-nose)"
      />

      {/* The metallic read: a bright sheen down one flank, shadow down the other. */}
      <path
        d="M42.6 20.6 C39.6 30.4 39 52.6 40.4 74.8"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M57.4 20.6 C60.2 30.6 60.8 52.2 59.4 74.8"
        fill="none"
        stroke="#0f1722"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.28"
      />
      <path d="M35.6 58.6 L64.4 58.6" fill="none" stroke="#1a2230" strokeWidth="0.9" opacity="0.32" />
      <path d="M40.2 66.4 L59.8 66.4" fill="none" stroke="#1a2230" strokeWidth="0.7" opacity="0.22" />

      <circle cx="50" cy="42.4" r="9.4" fill="#dbe6f5" />
      <circle cx="50" cy="42.4" r="9.4" fill="none" stroke="#354256" strokeWidth="1.1" />
      <circle cx="50" cy="42.4" r="7.1" fill="url(#rva-rocket-glass)" />
      <circle cx="47.6" cy="39.6" r="2.1" fill="#ffffff" opacity="0.8" />
      <path
        d="M43.4 46.2 A7.1 7.1 0 0 0 56.6 46.2"
        fill="none"
        stroke="#7ff3ff"
        strokeWidth="0.9"
        opacity="0.55"
      />
    </svg>
  );
}

/** The Asteroid: a cratered rock with rim lighting and a slow tumble. */
function AsteroidMark() {
  // The rock's own outline, so it is held at 3:1 against the Cell like the Rocket's: a
  // warm dust edge, drawn last so neither the rim light nor the shadow along the limbs
  // can dim the silhouette that identifies the Mark.
  const rim = { stroke: "#a8987a", strokeWidth: 1.5, strokeLinejoin: "round" } as const;
  const body =
    "M51 6 C65 3.6 79 11 86 24 C93 37 92 52 86 65 C80 79 68 91 54 93 C40 95 27 87 19 74 C11 62 10 46 16 34 C22 21 36 8.4 51 6 Z";

  return (
    <svg
      className="mark mark--asteroid"
      data-mark="asteroid"
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="rva-rock-body" cx="0.34" cy="0.26" r="0.92">
          <stop offset="0" stopColor="#a49a86" />
          <stop offset="0.32" stopColor="#7c7161" />
          <stop offset="0.62" stopColor="#544c40" />
          <stop offset="0.86" stopColor="#302b24" />
          <stop offset="1" stopColor="#14110e" />
        </radialGradient>
        <radialGradient id="rva-crater" cx="0.42" cy="0.34" r="0.72">
          <stop offset="0" stopColor="#100e0b" />
          <stop offset="0.62" stopColor="#2b251f" />
          <stop offset="0.88" stopColor="#514736" />
          <stop offset="1" stopColor="#7a6c53" />
        </radialGradient>
        <linearGradient id="rva-rock-rim" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#ffb066" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ffd9a3" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a3" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rva-rock-shadow" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#080706" stopOpacity="0.8" />
          <stop offset="0.5" stopColor="#080706" stopOpacity="0.22" />
          <stop offset="1" stopColor="#080706" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g className="mark__rock">
        <path d={body} fill="url(#rva-rock-body)" />

        {/* Rim light along the lit edge, shadow along the dark one. */}
        <path
          d="M51 6 C65 3.6 79 11 86 24"
          fill="none"
          stroke="url(#rva-rock-rim)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M19 74 C27 87 40 95 54 93"
          fill="none"
          stroke="url(#rva-rock-shadow)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Craters: a lit lip offset from the hole, so they read as depth. */}
        <ellipse cx="36" cy="34" rx="9.8" ry="7.8" transform="rotate(-12 36 34)" fill="#b9aa8b" opacity="0.45" />
        <ellipse cx="37" cy="35.4" rx="9" ry="7" transform="rotate(-12 37 35.4)" fill="url(#rva-crater)" />
        <ellipse cx="62" cy="51" rx="7.6" ry="6" transform="rotate(8 62 51)" fill="#b9aa8b" opacity="0.4" />
        <ellipse cx="62.8" cy="52.2" rx="6.8" ry="5.2" transform="rotate(8 62.8 52.2)" fill="url(#rva-crater)" />
        <ellipse cx="43" cy="68" rx="6.4" ry="4.8" transform="rotate(-6 43 68)" fill="#a2957a" opacity="0.38" />
        <ellipse cx="43.6" cy="69" rx="5.6" ry="4.1" transform="rotate(-6 43.6 69)" fill="url(#rva-crater)" />
        <ellipse cx="68" cy="30" rx="4.6" ry="3.6" fill="#b9aa8b" opacity="0.32" />
        <ellipse cx="68.4" cy="30.8" rx="3.9" ry="3" fill="url(#rva-crater)" />
        <ellipse cx="28" cy="56" rx="4.2" ry="3.4" fill="#8e8268" opacity="0.3" />
        <ellipse cx="28.4" cy="56.8" rx="3.5" ry="2.7" fill="url(#rva-crater)" />

        {/* Dust and grit. */}
        <g fill="#0f0d0b" opacity="0.5">
          <circle cx="50" cy="22" r="1.4" />
          <circle cx="73" cy="61" r="1.2" />
          <circle cx="35" cy="80" r="1.6" />
          <circle cx="57" cy="78" r="1" />
          <circle cx="24" cy="40" r="1.1" />
        </g>
        <g fill="#cbbda1" opacity="0.4">
          <circle cx="44" cy="26" r="0.9" />
          <circle cx="79" cy="45" r="0.8" />
          <circle cx="60" cy="84" r="0.9" />
        </g>

        {/* Last, so nothing laid over the rock dims the outline that identifies it. */}
        <path d={body} fill="none" {...rim} />
      </g>
    </svg>
  );
}
