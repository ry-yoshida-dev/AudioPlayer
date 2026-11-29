import { ApiResponseError } from "./ApiResponseError.js";
import type { Track } from "./Track.js";

/**
 * Parse the body of `GET /api/tracks`, `{"tracks": [{"id": "..."}]}`.
 *
 * @param body - Decoded JSON.
 * @returns The tracks in server order.
 * @throws ApiResponseError When the body does not have that shape.
 */
export function parseTrackList(body: unknown): readonly Track[] {
  if (!isRecord(body) || !Array.isArray(body["tracks"])) {
    throw new ApiResponseError("The track list has no tracks array");
  }
  return body["tracks"].map((entry: unknown, index: number): Track => {
    if (!isRecord(entry) || typeof entry["id"] !== "string" || entry["id"] === "") {
      throw new ApiResponseError(`Track ${index} has no id`);
    }
    return { id: entry["id"] };
  });
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
