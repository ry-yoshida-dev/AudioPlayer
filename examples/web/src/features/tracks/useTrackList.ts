import { useCallback, useEffect, useState } from "react";

import type { Track } from "@/api/Track.js";
import type { TrackApi } from "@/api/TrackApi.js";

import type { TrackListState } from "./TrackListState.js";

/**
 * Fetch the track list, cancelling the request on unmount or retry.
 *
 * @param api - Server client.
 * @returns The fetch state and a function fetching again.
 */
export function useTrackList(api: TrackApi): { readonly state: TrackListState; readonly reload: () => void } {
  const [state, setState] = useState<TrackListState>({ kind: "loading" });
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    const controller: AbortController = new AbortController();
    api
      .listTracks(controller.signal)
      .then((tracks: readonly Track[]) => setState({ kind: "loaded", tracks }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ kind: "failed", message: error instanceof Error ? error.message : String(error) });
        }
      });
    return () => controller.abort();
  }, [api, attempt]);

  const reload: () => void = useCallback((): void => {
    setState({ kind: "loading" });
    setAttempt((previous: number) => previous + 1);
  }, []);

  return { state, reload };
}
