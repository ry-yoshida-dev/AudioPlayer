import type { PlayerLabels } from "./PlayerLabels.js";

/**
 * English labels used for every label not passed to the player.
 */
export const defaultPlayerLabels: PlayerLabels = {
  player: "Audio player",
  play: "Play",
  pause: "Pause",
  replay: "Replay",
  seek: "Seek",
  playbackRate: "Playback speed",
  loading: "Loading…",
  failed: "Could not play the audio",
  shortcut: (key: string): string => `(${key})`,
};
