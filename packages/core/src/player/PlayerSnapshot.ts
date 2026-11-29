import type { PlaybackState } from "./PlaybackState.js";

/**
 * Immutable view of a player's state; a new object is published on every change.
 */
export interface PlayerSnapshot {
  readonly state: PlaybackState;
  /** Length of the media in seconds; 0 before loading. */
  readonly durationSeconds: number;
  /** Playback position, or the target of a pending seek, in seconds. */
  readonly positionSeconds: number;
  /** Speed multiplier; 1 is real time. */
  readonly playbackRate: number;
  /** Failure that moved the player to the failed state, or null. */
  readonly error: Error | null;
}
