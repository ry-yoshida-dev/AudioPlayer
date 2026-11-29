import { ApiResponseError } from "./ApiResponseError.js";
import type { Track } from "./Track.js";
import { parseTrackList } from "./TrackListParser.js";

/**
 * Client of the AudioPlayer server's track routes, on the page's own origin.
 */
export class TrackApi {
  /**
   * List the tracks of the served directory.
   *
   * @param signal - Cancels the request.
   * @returns The tracks.
   * @throws ApiResponseError When the server answers with an error or an unexpected body.
   * @throws TypeError When the server cannot be reached.
   */
  async listTracks(signal: AbortSignal): Promise<readonly Track[]> {
    const response: Response = await fetch("/api/tracks", { signal });
    if (!response.ok) {
      throw new ApiResponseError(`The server answered ${response.status} ${response.statusText}`);
    }
    const body: unknown = await response.json();
    return parseTrackList(body);
  }

  /**
   * URL streaming a track as seekable WAV.
   *
   * @param track - Track to play.
   * @returns A same-origin URL for an audio element.
   */
  audioUrl(track: Track): string {
    return `/api/tracks/audio?id=${encodeURIComponent(track.id)}`;
  }
}
