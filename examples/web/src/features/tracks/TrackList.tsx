import type { ReactElement } from "react";

import type { Track } from "@/api/Track.js";

import type { TrackListProps } from "./TrackListProps.js";

/**
 * Tracks of the served directory, with loading, empty and error states.
 *
 * @param props - Fetch state, selection and callbacks.
 * @returns The list.
 */
export function TrackList({ state, selectedTrack, onSelect, onReload }: TrackListProps): ReactElement {
  switch (state.kind) {
    case "loading":
      return <p className="notice">Loading tracks…</p>;
    case "failed":
      return (
        <div className="notice notice-error" role="alert">
          <p>Could not reach the audio server: {state.message}</p>
          <button type="button" className="text-button" onClick={onReload}>
            Retry
          </button>
        </div>
      );
    case "loaded":
      if (state.tracks.length === 0) {
        return (
          <div className="notice">
            <p>The served directory has no audio files.</p>
            <button type="button" className="text-button" onClick={onReload}>
              Reload
            </button>
          </div>
        );
      }
      return (
        <ul className="track-list" aria-label="Tracks">
          {state.tracks.map((track: Track) => (
            <li key={track.id}>
              <button
                type="button"
                className="track"
                aria-current={track.id === selectedTrack?.id}
                title={track.id}
                onClick={() => onSelect(track)}
              >
                {track.id}
              </button>
            </li>
          ))}
        </ul>
      );
    default:
      return assertNever(state);
  }
}

function assertNever(value: never): never {
  throw new TypeError(`Unhandled track list state: ${JSON.stringify(value)}`);
}
