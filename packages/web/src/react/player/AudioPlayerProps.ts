import type { CSSProperties, Ref } from "react";
import type { PlaybackRateRange, PlayerController } from "@audio-player/core";

import type { AudioSource } from "../../source/AudioSource.js";
import type { PlayerLabels } from "./PlayerLabels.js";

/**
 * Props of {@link AudioPlayer}.
 */
export interface AudioPlayerProps {
  /** Audio to play; a new value loads it from the start. */
  readonly source: AudioSource;
  /** Speed of each newly loaded source; 1 when omitted. */
  readonly initialPlaybackRate?: number;
  /** Speeds the speed slider offers; 0.25× to 2× in steps of 0.05 when omitted. */
  readonly playbackRateRange?: PlaybackRateRange;
  /** Jump of the arrow keys, in seconds; 5 when omitted. */
  readonly arrowStepSeconds?: number;
  /** Labels overriding the English defaults. */
  readonly labels?: Partial<PlayerLabels>;
  /** Called when loading or playback fails. */
  readonly onError?: (error: Error) => void;
  /** Receives the controller of the current source, or null. */
  readonly ref?: Ref<PlayerController | null>;
  readonly className?: string;
  readonly style?: CSSProperties;
}
