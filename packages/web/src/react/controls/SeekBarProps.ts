import type { ClockFormatter, PlayerController, PlayerSnapshot } from "@audio-player/core";

/**
 * Props of {@link SeekBar}.
 */
export interface SeekBarProps {
  /** Player to seek, or null before it exists. */
  readonly controller: PlayerController | null;
  readonly snapshot: PlayerSnapshot;
  readonly formatter: ClockFormatter;
  /** Accessible name and tooltip. */
  readonly label: string;
  /** Jump of the left and right arrow keys, in seconds. */
  readonly arrowStepSeconds: number;
  readonly isDisabled: boolean;
}
