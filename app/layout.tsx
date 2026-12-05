import type { Metadata } from "next";
import { Orbitron, Rajdhani } from "next/font/google";
import { Starfield } from "@/components/Starfield";
import "./globals.css";

/** Orbitron is the HUD chrome: headings and interface labels. */
const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

/** Rajdhani is the body text: it stays legible at small sizes on a phone. */
const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Rocket vs Asteroid",
  description:
    "A sci-fi tic-tac-toe game in which Rocket and Asteroid compete for a line of three.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${rajdhani.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SpaceBackdrop />
        {children}
      </body>
    </html>
  );
}

/**
 * Deep space behind the game: a faint nebula, a distant planet and the parallax
 * starfield. It is fixed, inert and hidden from assistive technology, so it never
 * takes part in the game.
 */
function SpaceBackdrop() {
  return (
    <div className="space" aria-hidden="true">
      <div className="space__nebula space__nebula--veil" />
      <div className="space__nebula space__nebula--flare" />
      <Planet />
      <Starfield />
    </div>
  );
}

/** The distant planet: vector gradients only, no raster art. */
function Planet() {
  return (
    <svg className="space__planet" viewBox="0 0 240 240" focusable="false">
      <defs>
        <radialGradient id="rva-planet-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.54" stopColor="#7fb6ff" stopOpacity="0.26" />
          <stop offset="0.8" stopColor="#4f7fd6" stopOpacity="0.1" />
          <stop offset="1" stopColor="#4f7fd6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rva-planet-body" cx="0.34" cy="0.28" r="0.88">
          <stop offset="0" stopColor="#a9c8f2" />
          <stop offset="0.36" stopColor="#6289bf" />
          <stop offset="0.72" stopColor="#283c66" />
          <stop offset="1" stopColor="#080d1e" />
        </radialGradient>
        <linearGradient id="rva-planet-ring" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f0b27a" stopOpacity="0.04" />
          <stop offset="0.34" stopColor="#f6c89a" stopOpacity="0.48" />
          <stop offset="0.62" stopColor="#ffd9b0" stopOpacity="0.3" />
          <stop offset="1" stopColor="#f0b27a" stopOpacity="0.03" />
        </linearGradient>
        <clipPath id="rva-planet-disc">
          <circle cx="120" cy="120" r="92" />
        </clipPath>
        <clipPath id="rva-planet-near-side">
          <rect x="0" y="120" width="240" height="120" />
        </clipPath>
      </defs>

      <circle cx="120" cy="120" r="119" fill="url(#rva-planet-halo)" />

      <g transform="rotate(-16 120 120)">
        <ellipse
          cx="120"
          cy="120"
          rx="134"
          ry="26"
          fill="none"
          stroke="url(#rva-planet-ring)"
          strokeWidth="7"
        />
      </g>

      <circle cx="120" cy="120" r="92" fill="url(#rva-planet-body)" />

      <g clipPath="url(#rva-planet-disc)">
        <g fill="none" stroke="#dbe9ff">
          <ellipse cx="120" cy="84" rx="92" ry="16" strokeWidth="6" opacity="0.16" />
          <ellipse cx="120" cy="110" rx="92" ry="13" strokeWidth="4" opacity="0.12" />
          <ellipse cx="120" cy="142" rx="92" ry="18" strokeWidth="8" opacity="0.09" />
          <ellipse cx="120" cy="174" rx="92" ry="12" strokeWidth="5" opacity="0.1" />
        </g>
      </g>

      <g clipPath="url(#rva-planet-near-side)">
        <g transform="rotate(-16 120 120)">
          <ellipse
            cx="120"
            cy="120"
            rx="134"
            ry="26"
            fill="none"
            stroke="url(#rva-planet-ring)"
            strokeWidth="7"
          />
        </g>
      </g>

      <circle
        cx="120"
        cy="120"
        r="92"
        fill="none"
        stroke="#ffd9b0"
        strokeWidth="1.2"
        opacity="0.28"
      />
    </svg>
  );
}
