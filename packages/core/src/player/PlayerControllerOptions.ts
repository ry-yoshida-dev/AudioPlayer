import type { PlaybackEngine } from "./PlaybackEngine.js";

/**
 * Inputs of a {@link PlayerController}.
 */
export interface PlayerControllerOptions {
  /** Platform engine the controller drives; the controller disposes it. */
  readonly engine: PlaybackEngine;
  /** Initial speed multiplier; 1 when omitted. */
  readonly playbackRate?: number;
}
