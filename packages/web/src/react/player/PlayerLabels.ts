/**
 * Text of the player's controls and states, for localization.
 */
export interface PlayerLabels {
  /** Name of the whole player. */
  readonly player: string;
  readonly play: string;
  readonly pause: string;
  /** Play button after the end. */
  readonly replay: string;
  readonly seek: string;
  readonly playbackRate: string;
  readonly loading: string;
  /** Prefix of the failure message. */
  readonly failed: string;
  /** Tooltip text of a keyboard shortcut, such as `(Space)`. */
  readonly shortcut: (key: string) => string;
}
