import type { MediaInfo, PlaybackEngine, PlaybackEngineEvents } from "../../src/index.js";
import { PlayOutcome } from "../../src/index.js";

/**
 * Engine recording every command; tests drive its events by hand.
 */
export class FakePlaybackEngine implements PlaybackEngine {
  readonly seeks: number[] = [];
  readonly rates: number[] = [];
  isPlaying: boolean = false;
  isDisposed: boolean = false;
  playOutcome: PlayOutcome = PlayOutcome.STARTED;
  private eventsOrNull: PlaybackEngineEvents | null = null;
  private readonly seekResolvers: (() => void)[] = [];

  constructor(
    private readonly durationSeconds: number,
    private readonly isSeekManual: boolean = false,
  ) {}

  get events(): PlaybackEngineEvents {
    if (this.eventsOrNull === null) {
      throw new Error("The engine is not loaded");
    }
    return this.eventsOrNull;
  }

  load(events: PlaybackEngineEvents): Promise<MediaInfo> {
    this.eventsOrNull = events;
    return Promise.resolve({ durationSeconds: this.durationSeconds });
  }

  play(): Promise<PlayOutcome> {
    this.isPlaying = this.playOutcome === PlayOutcome.STARTED;
    return Promise.resolve(this.playOutcome);
  }

  pause(): void {
    this.isPlaying = false;
  }

  seek(positionSeconds: number): Promise<void> {
    this.seeks.push(positionSeconds);
    if (!this.isSeekManual) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve: () => void) => {
      this.seekResolvers.push(resolve);
    });
  }

  /** Finish the oldest seek left pending by a manual-seek engine. */
  finishSeek(): void {
    this.seekResolvers.shift()?.();
  }

  setPlaybackRate(rate: number): void {
    this.rates.push(rate);
  }

  dispose(): void {
    this.isDisposed = true;
  }
}
