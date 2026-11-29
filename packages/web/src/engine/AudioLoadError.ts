/**
 * Raised when the browser cannot open or decode the audio.
 */
export class AudioLoadError extends Error {
  override readonly name: string = "AudioLoadError";
}
