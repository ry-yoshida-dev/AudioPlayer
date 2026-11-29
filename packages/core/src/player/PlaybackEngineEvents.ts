/**
 * Callbacks through which a playback engine reports to its controller.
 */
export interface PlaybackEngineEvents {
  /** The playback position moved, while playing or after a seek. */
  readonly onPositionChange: (positionSeconds: number) => void;
  /** Playback started or stopped, including from outside the controller such as media keys. */
  readonly onPlayingChange: (isPlaying: boolean) => void;
  /** Playback reached the end of the media. */
  readonly onEnded: () => void;
  /** Decoding or network failure after loading. */
  readonly onError: (error: Error) => void;
}
