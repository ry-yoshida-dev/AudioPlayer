/**
 * What a playback engine learns about its media while loading.
 */
export interface MediaInfo {
  /** Length of the media in seconds; positive and finite. */
  readonly durationSeconds: number;
}
