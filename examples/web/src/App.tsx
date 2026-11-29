import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { AudioPlayer } from "@audio-player/web";

import type { Track } from "@/api/Track.js";
import { TrackApi } from "@/api/TrackApi.js";
import { TrackList } from "@/features/tracks/TrackList.js";
import type { TrackListState } from "@/features/tracks/TrackListState.js";
import { useTrackList } from "@/features/tracks/useTrackList.js";

/**
 * Demo page: lists the tracks of the AudioPlayer server and plays the chosen one.
 *
 * @returns The page.
 */
export function App(): ReactElement {
  const api: TrackApi = useMemo((): TrackApi => new TrackApi(), []);
  const { state, reload } = useTrackList(api);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

  return (
    <main className="page">
      <header className="header">
        <h1>AudioPlayer</h1>
        <span className="connection" data-state={state.kind}>
          {connectionTextOf(state)}
        </span>
      </header>
      {selectedTrack === null ? (
        <p className="notice placeholder">Choose a track to play.</p>
      ) : (
        <section className="now-playing" aria-label="Now playing">
          <h2 title={selectedTrack.id}>{selectedTrack.id}</h2>
          <AudioPlayer source={api.audioUrl(selectedTrack)} />
        </section>
      )}
      <TrackList state={state} selectedTrack={selectedTrack} onSelect={setSelectedTrack} onReload={reload} />
    </main>
  );
}

function connectionTextOf(state: TrackListState): string {
  switch (state.kind) {
    case "loading":
      return "Connecting…";
    case "loaded":
      return "Server connected";
    case "failed":
      return "Server unreachable";
    default:
      return assertNever(state);
  }
}

function assertNever(value: never): never {
  throw new TypeError(`Unhandled track list state: ${JSON.stringify(value)}`);
}
