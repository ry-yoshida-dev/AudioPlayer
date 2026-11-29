import type { MediaInfo } from "./MediaInfo.js";
import type { PlaybackEngineEvents } from "./PlaybackEngineEvents.js";
import type { PlayOutcome } from "./PlayOutcome.js";

/**
 * Platform decoder and clock driven by a {@link PlayerController}.
 *
 * Each platform implements it over its native media stack, so the controller
 * and the controls never touch platform APIs.
 */
export interface PlaybackEngine {
  /**
   * Open the media and start reporting events.
   *
   * @param events - Callbacks for position, play state, end and errors.
   * @returns The duration of the media.
   */
  load(events: PlaybackEngineEvents): Promise<MediaInfo>;
  /**
   * Start or resume playback.
   *
   * @returns Whether playback started or a pause interrupted the request;
   *   rejects only when playback cannot start.
   */
  play(): Promise<PlayOutcome>;
  /** Stop playback at the current position. */
  pause(): void;
  /**
   * Move the playback position.
   *
   * @param positionSeconds - Target position in seconds, within the media.
   */
  seek(positionSeconds: number): Promise<void>;
  /** Set the speed multiplier, keeping the pitch; 1 is real time. */
  setPlaybackRate(rate: number): void;
  /** Release the decoder and every platform resource. */
  dispose(): void;
}
