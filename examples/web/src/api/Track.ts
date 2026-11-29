/**
 * Audio file served by the AudioPlayer server, as listed by `GET /api/tracks`.
 */
export interface Track {
  /** Path relative to the served directory, such as `albums/intro.flac`. */
  readonly id: string;
}
