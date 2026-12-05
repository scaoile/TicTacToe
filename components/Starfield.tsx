"use client";

import { useEffect, useRef } from "react";

/** One star of the parallax starfield. */
type Star = {
  /** Position in CSS pixels, drifting leftwards. */
  x: number;
  y: number;
  radius: number;
  /** 0 is far away and still, 1 is near and quick: it drives size, brightness and parallax. */
  depth: number;
  /** Horizontal drift in CSS pixels per second. */
  drift: number;
  /** Phase of the brightness pulse, in radians. */
  phase: number;
  /** Speed of the brightness pulse, in radians per second. */
  twinkle: number;
  /** A CSS colour with its alpha left open, so each star fades with its own pulse. */
  tint: string;
};

/** Blue-white and a little warm yellow, the way a real star field reads. */
const TINTS = [
  "rgba(176, 203, 255, ",
  "rgba(214, 232, 255, ",
  "rgba(255, 245, 224, ",
];

/** Roughly one star per this many square CSS pixels, capped for slow phones. */
const PIXELS_PER_STAR = 7000;
const MAX_STARS = 420;
const MIN_STARS = 70;

/**
 * A parallax starfield drawn on a canvas: three bands of depth drift at different
 * speeds and shift slightly with the pointer. It is decoration, so it is hidden from
 * assistive technology, and it only ever touches the canvas after the server render.
 *
 * With the system reduced-motion preference on it draws one frame and keeps it: the drift
 * never starts, and the pointer cannot nudge the frozen sky.
 */
export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Browser-only from here down: during the server render there is no canvas to draw on.
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let stars: Star[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const seedStars = () => {
      const count = Math.min(
        MAX_STARS,
        Math.max(MIN_STARS, Math.round((width * height) / PIXELS_PER_STAR)),
      );

      stars = Array.from({ length: count }, () => {
        // Most stars sit far away; only a few are close enough to move quickly.
        const depth = Math.random() ** 1.8;

        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.4 + depth * 1.5,
          depth,
          drift: -(3 + depth * 26),
          phase: Math.random() * Math.PI * 2,
          twinkle: 0.4 + Math.random() * 1.4,
          tint: TINTS[Math.floor(Math.random() * TINTS.length)],
        };
      });
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(bounds.width));
      height = Math.max(1, Math.round(bounds.height));

      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);

      seedStars();
    };

    const draw = (seconds: number) => {
      context.clearRect(0, 0, width, height);

      for (const star of stars) {
        const pulse = 0.62 + 0.38 * Math.sin(seconds * star.twinkle + star.phase);
        const alpha = Math.min(1, (0.18 + star.depth * 0.8) * pulse);
        const x = star.x + pointer.x * star.depth * 26;
        const y = star.y + pointer.y * star.depth * 16;

        if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;

        context.fillStyle = `${star.tint}${alpha.toFixed(3)})`;
        context.beginPath();
        context.arc(x, y, star.radius, 0, Math.PI * 2);
        context.fill();

        // The near stars get a faint halo instead of a shadow blur, which is far cheaper.
        if (star.depth > 0.55) {
          context.fillStyle = `${star.tint}${(alpha * 0.14).toFixed(3)})`;
          context.beginPath();
          context.arc(x, y, star.radius * 3.4, 0, Math.PI * 2);
          context.fill();
        }
      }
    };

    const step = (seconds: number) => {
      const delta = previous === 0 ? 0 : Math.min(seconds - previous, 0.05);
      previous = seconds;

      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      for (const star of stars) {
        star.x += star.drift * delta;
        if (star.x < -6) star.x += width + 12;
        else if (star.x > width + 6) star.x -= width + 12;
      }

      draw(seconds);
    };

    const loop = (time: number) => {
      step(time / 1000);
      frame = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (frame !== 0) return;
      previous = 0;
      frame = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    // Reduced motion asks for a still sky: one frozen frame instead of the drift.
    const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");

    const trackPointer = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / width - 0.5) * 2;
      pointer.targetY = (event.clientY / height - 0.5) * 2;
    };

    // The pointer only shifts the drift as it runs, so with the drift stopped nothing may
    // nudge the frozen frame: the listener goes, and the view goes back to its centre.
    const followPointer = (follow: boolean) => {
      window.removeEventListener("pointermove", trackPointer);
      if (follow) {
        window.addEventListener("pointermove", trackPointer);
        return;
      }
      pointer.x = pointer.targetX = 0;
      pointer.y = pointer.targetY = 0;
    };

    const applyMotionPreference = () => {
      if (stillness.matches) {
        stop();
        followPointer(false);
        draw(0);
      } else {
        followPointer(true);
        start();
      }
    };

    const handleResize = () => {
      resize();
      if (stillness.matches) draw(0);
    };

    resize();
    draw(0);
    window.addEventListener("resize", handleResize);
    stillness.addEventListener("change", applyMotionPreference);
    applyMotionPreference();

    return () => {
      stop();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", trackPointer);
      stillness.removeEventListener("change", applyMotionPreference);
    };
  }, []);

  return <canvas ref={canvasRef} className="space__stars" aria-hidden="true" />;
}
