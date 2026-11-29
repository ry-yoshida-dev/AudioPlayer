import type { PlaybackRateRange } from "@audio-player/core";

/**
 * Props of {@link SpeedSlider}.
 */
export interface SpeedSliderProps {
  readonly playbackRate: number;
  /** Speeds the slider offers. */
  readonly range: PlaybackRateRange;
  /** Accessible name and tooltip. */
  readonly label: string;
  readonly isDisabled: boolean;
  readonly onSelect: (rate: number) => void;
}
