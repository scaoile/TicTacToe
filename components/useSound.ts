"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** The one-off sounds the game can raise. */
export type Cue = "rocket" | "asteroid" | "win" | "draw" | "ui";

/** The file each Cue plays, and how loudly it sits against the others. */
const CUES: Record<Cue, { readonly file: string; readonly level: number }> = {
  rocket: { file: "/audio/laser-small.ogg", level: 0.45 },
  asteroid: { file: "/audio/impact-mining.ogg", level: 0.55 },
  win: { file: "/audio/win-rise.ogg", level: 0.6 },
  draw: { file: "/audio/draw-low.ogg", level: 0.5 },
  ui: { file: "/audio/ui-select.ogg", level: 0.28 },
};

/** The loop under the game, and how far below the Cues it sits. */
const BACKGROUND = { file: "/audio/space-engine-low.ogg", level: 0.15 } as const;

/**
 * Where the on/off choice is kept. It is deliberately not part of the saved Game: whether a
 * device makes a noise is a property of the device, not of the Round being played on it.
 */
const SOUND_KEY = "rocket-vs-asteroid.sound";

/** How long the master gain takes to reach silence or full voice, so nothing pops. */
const FADE_SECONDS = 0.12;

/** A running soundscape: everything it needs to make a noise, and nothing else. */
type Soundscape = {
  play: (cue: Cue) => void;
  setMuted: (muted: boolean) => void;
  dispose: () => void;
};

/**
 * Opens the browser's audio, loads the six files and wires them to one master gain.
 *
 * This is only ever called from something a person did — a click, a key press — because a
 * browser refuses to start audio otherwise, and rightly so: nothing here plays before the game
 * knows it has been noticed. Files are fetched once and decoded into buffers; a failure to load
 * one is swallowed, because a game without a noise is still a game, while a game that throws on
 * a missing sound is not.
 */
function openSoundscape(): Soundscape {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 1;
  master.connect(context.destination);

  const decoded = new Map<string, AudioBuffer>();
  const loading = new Map<string, Promise<AudioBuffer>>();

  function load(file: string): Promise<AudioBuffer> {
    const ready = decoded.get(file);
    if (ready) return Promise.resolve(ready);

    const started = loading.get(file);
    if (started) return started;

    const request = fetch(file)
      .then((response) => response.arrayBuffer())
      .then((data) => context.decodeAudioData(data))
      .then((buffer) => {
        decoded.set(file, buffer);
        loading.delete(file);
        return buffer;
      })
      .catch((error: unknown) => {
        loading.delete(file);
        throw error;
      });

    loading.set(file, request);
    return request;
  }

  function play(cue: Cue) {
    const { file, level } = CUES[cue];
    load(file)
      .then((buffer) => {
        const gain = context.createGain();
        gain.gain.value = level;
        gain.connect(master);

        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(gain);
        source.start();
      })
      .catch(() => {
        // A sound that will not load is a sound the game goes on without.
      });
  }

  // The loop under everything: one engine humming in the dark, restarted only by a reload.
  const background = context.createGain();
  background.gain.value = BACKGROUND.level;
  background.connect(master);

  load(BACKGROUND.file)
    .then((buffer) => {
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(background);
      source.start();
    })
    .catch(() => {});

  function setMuted(muted: boolean) {
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(muted ? 0 : 1, now + FADE_SECONDS);
  }

  return {
    play,
    setMuted,
    dispose: () => {
      void context.close();
    },
  };
}

/** What the page needs from the sound: a cue to raise, and the switch that silences it. */
export type Sound = {
  /** Whether the game is making a noise. */
  readonly enabled: boolean;
  /**
   * Whether this browser can make the game's noises at all: it needs Web Audio, and it needs to
   * be able to decode the format the files are in.
   */
  readonly supported: boolean;
  /** Raises one Cue, or does nothing when the sound is off. */
  readonly play: (cue: Cue) => void;
  /** Flips the sound on or off, and remembers the choice. */
  readonly toggle: () => void;
};

/**
 * Whether this browser can play the game's audio.
 *
 * Two things are asked. Web Audio, because that is how the files are played. And whether the
 * browser can decode Ogg Vorbis, because that is what the files are: Safari cannot, and asking it
 * to try means fetching six files that can only fail to decode.
 */
function canPlayGameAudio(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof window.AudioContext !== "function") return false;

  return document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"') !== "";
}

/**
 * The game's sound.
 *
 * The audio context is opened lazily, on the first thing the person does, because browsers
 * require a gesture before audio may start — and because a page that opens an audio context it
 * never uses is a page being rude about someone's speakers. Nothing is played while the sound is
 * off: every cue checks first, so a muted game costs nothing but the loop it is not playing.
 */
export function useSound(): Sound {
  const [enabled, setEnabled] = useState(true);
  const [supported, setSupported] = useState(true);
  // Read by the callbacks below, which must not re-create themselves on every toggle.
  const enabledRef = useRef(true);
  const supportedRef = useRef(true);
  const soundscape = useRef<Soundscape | null>(null);

  const open = useCallback((): Soundscape | null => {
    if (!supportedRef.current) return null;

    const running = soundscape.current;
    if (running) return running;

    let opened: Soundscape;
    try {
      opened = openSoundscape();
    } catch {
      // Web Audio is there but refused to start. The game goes on in silence rather than
      // failing the move that asked for a noise.
      supportedRef.current = false;
      setSupported(false);
      return null;
    }

    opened.setMuted(!enabledRef.current);
    soundscape.current = opened;
    return opened;
  }, []);

  const play = useCallback(
    (cue: Cue) => {
      if (!enabledRef.current) return;

      try {
        open()?.play(cue);
      } catch {
        // A sound is never worth a broken move: whatever went wrong here, the game continues.
      }
    },
    [open],
  );

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);

    try {
      window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      // A browser with storage switched off still gets to hear the game this once.
    }

    if (next) {
      const opened = open();
      opened?.play("ui");
      return;
    }

    soundscape.current?.setMuted(true);
  }, [open]);

  // The saved choice, and whether this browser can play the game's audio at all, are both read
  // after mount: the server renders neither, and asking here keeps the first render identical on
  // both sides.
  useEffect(() => {
    const canPlay = canPlayGameAudio();
    supportedRef.current = canPlay;

    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(SOUND_KEY);
    } catch {
      saved = null;
    }

    enabledRef.current = saved !== "off";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one read of what this browser can do
    setSupported(canPlay);
    setEnabled(saved !== "off");
  }, []);

  // The loop starts on the first thing the person does, whichever it is.
  useEffect(() => {
    const start = () => {
      open();
    };

    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, [open]);

  useEffect(
    () => () => {
      soundscape.current?.dispose();
      soundscape.current = null;
    },
    [],
  );

  return { enabled, supported, play, toggle };
}
