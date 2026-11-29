/**
 * Lifecycle state of a player.
 */
export enum PlaybackState {
  /** Created; {@link PlayerController.load} not called yet. */
  IDLE = "idle",
  /** Opening the media and reading its duration. */
  LOADING = "loading",
  /** Loaded and silent at the current position. */
  PAUSED = "paused",
  /** Playing from the current position. */
  PLAYING = "playing",
  /** Stopped at the end of the media. */
  ENDED = "ended",
  /** Loading or playback failed; see the snapshot's error. */
  FAILED = "failed",
}
