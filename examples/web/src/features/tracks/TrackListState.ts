import type { Track } from "@/api/Track.js";

/**
 * Progress of fetching the track list from the server.
 */
export type TrackListState =
  | { readonly kind: "loading" }
  | { readonly kind: "loaded"; readonly tracks: readonly Track[] }
  | { readonly kind: "failed"; readonly message: string };
