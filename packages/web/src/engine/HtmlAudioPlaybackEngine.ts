import { PlayOutcome } from "@audio-player/core";
import type { MediaInfo, PlaybackEngine, PlaybackEngineEvents } from "@audio-player/core";

import type { AudioSource } from "../source/AudioSource.js";
import { AudioLoadError } from "./AudioLoadError.js";

/**
 * {@link PlaybackEngine} over a detached `HTMLAudioElement`.
 *
 * The browser decodes and buffers, fetching URLs with HTTP range requests so
 * seeking needs no full download, and keeps the pitch when the speed changes.
 * Positions are reported once per animation frame while playing, so seek bars
 * move smoothly.
 */
export class HtmlAudioPlaybackEngine implements PlaybackEngine {
  private readonly audio: HTMLAudioElement;
  private readonly source: AudioSource;
  private readonly listeners: AbortController = new AbortController();
  private objectUrl: string | null = null;
  private animationFrame: number | null = null;
  private rejectLoad: ((error: Error) => void) | null = null;

  /**
   * Create an engine for one source; nothing is fetched before {@link load}.
   *
   * @param source - URL or `Blob` to play.
   */
  constructor(source: AudioSource) {
    this.source = source;
    this.audio = document.createElement("audio");
    this.audio.preload = "metadata";
    this.audio.preservesPitch = true;
  }

  load(events: PlaybackEngineEvents): Promise<MediaInfo> {
    const { signal }: AbortController = this.listeners;
    return new Promise<MediaInfo>((resolve: (info: MediaInfo) => void, reject: (error: Error) => void): void => {
      this.rejectLoad = reject;
      this.audio.addEventListener(
        "loadedmetadata",
        () => {
          this.rejectLoad = null;
          this.listen(events, signal);
          resolve({ durationSeconds: this.audio.duration });
        },
        { once: true, signal },
      );
      this.audio.addEventListener(
        "error",
        () => {
          this.rejectLoad = null;
          reject(this.mediaError());
        },
        { once: true, signal },
      );
      this.audio.src = this.sourceUrl();
    });
  }

  async play(): Promise<PlayOutcome> {
    try {
      await this.audio.play();
    } catch (error: unknown) {
      // play() rejects with AbortError when pause() or a new load interrupts it.
      if (error instanceof DOMException && error.name === "AbortError") {
        return PlayOutcome.INTERRUPTED;
      }
      throw error;
    }
    return PlayOutcome.STARTED;
  }

  pause(): void {
    this.audio.pause();
  }

  seek(positionSeconds: number): Promise<void> {
    const { signal }: AbortController = this.listeners;
    return new Promise<void>((resolve: () => void, reject: (error: Error) => void): void => {
      const seekListeners: AbortController = new AbortController();
      const finish: (settle: () => void) => void = (settle: () => void): void => {
        seekListeners.abort();
        settle();
      };
      const options: AddEventListenerOptions = { signal: AbortSignal.any([signal, seekListeners.signal]) };
      this.audio.addEventListener("seeked", () => finish(resolve), options);
      this.audio.addEventListener("error", () => finish(() => reject(this.mediaError())), options);
      signal.addEventListener("abort", () => finish(resolve), { signal: seekListeners.signal });
      this.audio.currentTime = positionSeconds;
    });
  }

  setPlaybackRate(rate: number): void {
    this.audio.playbackRate = rate;
  }

  dispose(): void {
    this.stopPositionUpdates();
    this.rejectLoad?.(new AudioLoadError("The player was disposed while loading"));
    this.rejectLoad = null;
    this.listeners.abort();
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    if (this.objectUrl !== null) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  private listen(events: PlaybackEngineEvents, signal: AbortSignal): void {
    const options: AddEventListenerOptions = { signal };
    this.audio.addEventListener(
      "play",
      () => {
        events.onPlayingChange(true);
        this.startPositionUpdates(events);
      },
      options,
    );
    this.audio.addEventListener(
      "pause",
      () => {
        this.stopPositionUpdates();
        events.onPlayingChange(false);
      },
      options,
    );
    this.audio.addEventListener("seeked", () => events.onPositionChange(this.audio.currentTime), options);
    this.audio.addEventListener("ended", () => events.onEnded(), options);
    this.audio.addEventListener("error", () => events.onError(this.mediaError()), options);
  }

  private startPositionUpdates(events: PlaybackEngineEvents): void {
    this.stopPositionUpdates();
    const tick: () => void = (): void => {
      events.onPositionChange(this.audio.currentTime);
      this.animationFrame = requestAnimationFrame(tick);
    };
    this.animationFrame = requestAnimationFrame(tick);
  }

  private stopPositionUpdates(): void {
    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  private sourceUrl(): string {
    if (typeof this.source === "string") {
      return this.source;
    }
    this.objectUrl = URL.createObjectURL(this.source);
    return this.objectUrl;
  }

  private mediaError(): AudioLoadError {
    const error: MediaError | null = this.audio.error;
    return new AudioLoadError(error === null || error.message === "" ? "The audio could not be played" : error.message);
  }
}
