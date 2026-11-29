import type { Track } from "@/api/Track.js";

import type { TrackListState } from "./TrackListState.js";

/**
 * Props of {@link TrackList}.
 */
export interface TrackListProps {
  readonly state: TrackListState;
  readonly selectedTrack: Track | null;
  readonly onSelect: (track: Track) => void;
  readonly onReload: () => void;
}
