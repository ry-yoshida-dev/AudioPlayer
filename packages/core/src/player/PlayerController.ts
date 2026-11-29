import { ListenerSet } from "../event/ListenerSet.js";
import type { Unsubscribe } from "../event/Unsubscribe.js";
import type { MediaInfo } from "./MediaInfo.js";
import type { PlaybackEngine } from "./PlaybackEngine.js";
import type { PlaybackEngineEvents } from "./PlaybackEngineEvents.js";
import { PlaybackState } from "./PlaybackState.js";
import { PlayOutcome } from "./PlayOutcome.js";
import type { PlayerControllerOptions } from "./PlayerControllerOptions.js";
import type { PlayerSnapshot } from "./PlayerSnapshot.js";
import { PlayerStateError } from "./PlayerStateError.js";

/**
 * Platform-independent audio player: owns the playback state machine and
 * drives a platform {@link PlaybackEngine}.
 *
 * UI layers read {@link PlayerController.getSnapshot} (React's
 * `useSyncExternalStore` contract) and call the commands below.
 */
export class PlayerController {
  private readonly engine: PlaybackEngine;
  private readonly snapshotListeners: ListenerSet<void> = new ListenerSet();
  private snapshot: PlayerSnapshot;
  private pendingSeekSeconds: number | null = null;
  private seekChain: Promise<void> | null = null;
  private playRequestCount: number = 0;
  private pendingPlayCount: number = 0;
  private isDisposed: boolean = false;

  /**
   * Create an idle player.
   *
   * @param options - Engine and initial settings.
   * @throws RangeError When the playback rate is not positive and finite.
   */
  constructor(options: PlayerControllerOptions) {
    const playbackRate: number = options.playbackRate ?? 1;
    PlayerController.requireValidRate(playbackRate);
    this.engine = options.engine;
    this.snapshot = {
      state: PlaybackState.IDLE,
      durationSeconds: 0,
      positionSeconds: 0,
      playbackRate,
      error: null,
    };
  }

  /**
   * Register a listener for snapshot changes.
   *
   * @param listener - Called after every snapshot change.
   * @returns A function removing the listener.
   */
  readonly subscribe = (listener: () => void): Unsubscribe => this.snapshotListeners.add(listener);

  /**
   * Current snapshot; the same object until the state changes.
   *
   * @returns The snapshot.
   */
  readonly getSnapshot = (): PlayerSnapshot => this.snapshot;

  /**
   * Open the media and read its duration, ending paused at the start.
   *
   * @throws PlayerStateError When the player was already loaded or disposed.
   * @throws RangeError When the engine reports a duration that is not positive and finite.
   */
  async load(): Promise<void> {
    if (this.isDisposed || this.snapshot.state !== PlaybackState.IDLE) {
      throw new PlayerStateError(`load() needs an idle player, the player is ${this.describeState()}`);
    }
    this.update({ state: PlaybackState.LOADING });
    try {
      const mediaInfo: MediaInfo = await this.engine.load(this.createEngineEvents());
      if (!Number.isFinite(mediaInfo.durationSeconds) || mediaInfo.durationSeconds <= 0) {
        throw new RangeError(`The media must have a positive, finite duration, given: ${mediaInfo.durationSeconds}`);
      }
      this.engine.setPlaybackRate(this.snapshot.playbackRate);
      this.update({ state: PlaybackState.PAUSED, durationSeconds: mediaInfo.durationSeconds, positionSeconds: 0 });
    } catch (error: unknown) {
      this.fail(error);
      throw error;
    }
  }

  /**
   * Start playback, restarting from the beginning after the end.
   *
   * @throws PlayerStateError When the media is not loaded.
   */
  async play(): Promise<void> {
    this.requireLoaded("play");
    if (this.snapshot.state === PlaybackState.PLAYING) {
      return;
    }
    if (this.snapshot.state === PlaybackState.ENDED || this.snapshot.positionSeconds >= this.snapshot.durationSeconds) {
      await this.seekToSeconds(0);
    }
    this.update({ state: PlaybackState.PLAYING });
    await this.startEngine();
  }

  /**
   * Stop at the current position.
   *
   * @throws PlayerStateError When the media is not loaded.
   */
  pause(): void {
    this.requireLoaded("pause");
    this.engine.pause();
    if (this.snapshot.state === PlaybackState.PLAYING) {
      this.update({ state: PlaybackState.PAUSED });
    }
  }

  /**
   * Pause when playing, play otherwise.
   *
   * @throws PlayerStateError When the media is not loaded.
   */
  async togglePlayback(): Promise<void> {
    if (this.snapshot.state === PlaybackState.PLAYING) {
      this.pause();
      return;
    }
    await this.play();
  }

  /**
   * Move to a position, kept inside the media; the operation behind a seek bar.
   * Seeks issued while one is running are coalesced into the latest.
   *
   * @param seconds - Target position in seconds.
   * @throws PlayerStateError When the media is not loaded.
   * @throws RangeError When the position is not finite.
   */
  async seekToSeconds(seconds: number): Promise<void> {
    this.requireLoaded("seekToSeconds");
    if (!Number.isFinite(seconds)) {
      throw new RangeError(`seconds must be finite, given: ${seconds}`);
    }
    const target: number = Math.min(Math.max(seconds, 0), this.snapshot.durationSeconds);
    this.update({
      state: this.snapshot.state === PlaybackState.ENDED ? PlaybackState.PAUSED : this.snapshot.state,
      positionSeconds: target,
    });
    await this.requestSeek(target);
  }

  /**
   * Jump by a duration from the current position.
   *
   * @param deltaSeconds - Signed jump in seconds.
   * @throws PlayerStateError When the media is not loaded.
   */
  async seekBy(deltaSeconds: number): Promise<void> {
    this.requireLoaded("seekBy");
    await this.seekToSeconds(this.snapshot.positionSeconds + deltaSeconds);
  }

  /**
   * Set the speed multiplier; the pitch is kept.
   *
   * @param rate - Positive multiplier; 1 is real time.
   * @throws RangeError When the rate is not positive and finite.
   */
  setPlaybackRate(rate: number): void {
    PlayerController.requireValidRate(rate);
    if (this.snapshot.durationSeconds > 0) {
      this.engine.setPlaybackRate(rate);
    }
    this.update({ playbackRate: rate });
  }

  /**
   * Release the engine and every listener; the controller is unusable afterwards.
   */
  dispose(): void {
    if (this.isDisposed) {
      return;
    }
    this.isDisposed = true;
    this.engine.dispose();
    this.snapshotListeners.clear();
  }

  private createEngineEvents(): PlaybackEngineEvents {
    return {
      onPositionChange: (positionSeconds: number): void => this.handlePositionChange(positionSeconds),
      onPlayingChange: (isPlaying: boolean): void => this.handlePlayingChange(isPlaying),
      onEnded: (): void => this.handleEnded(),
      onError: (error: Error): void => this.fail(error),
    };
  }

  private handlePositionChange(positionSeconds: number): void {
    // While seeking, the snapshot already shows the target; stale engine positions would make it jump back.
    if (this.isDisposed || this.seekChain !== null || this.snapshot.durationSeconds === 0) {
      return;
    }
    const position: number = Math.min(Math.max(positionSeconds, 0), this.snapshot.durationSeconds);
    if (position !== this.snapshot.positionSeconds) {
      this.update({ positionSeconds: position });
    }
  }

  private handlePlayingChange(isPlaying: boolean): void {
    if (this.isDisposed) {
      return;
    }
    switch (this.snapshot.state) {
      case PlaybackState.PLAYING:
        if (!isPlaying && this.seekChain === null && this.pendingPlayCount === 0) {
          this.update({ state: PlaybackState.PAUSED });
        }
        return;
      case PlaybackState.PAUSED:
      case PlaybackState.ENDED:
        if (isPlaying) {
          this.update({ state: PlaybackState.PLAYING });
        }
        return;
      case PlaybackState.IDLE:
      case PlaybackState.LOADING:
      case PlaybackState.FAILED:
        return;
      default:
        PlayerController.assertNever(this.snapshot.state);
    }
  }

  private handleEnded(): void {
    if (this.isDisposed || this.snapshot.state === PlaybackState.FAILED) {
      return;
    }
    this.update({ state: PlaybackState.ENDED, positionSeconds: this.snapshot.durationSeconds });
  }

  private async startEngine(): Promise<void> {
    this.playRequestCount += 1;
    const playRequest: number = this.playRequestCount;
    this.pendingPlayCount += 1;
    let outcome: PlayOutcome;
    try {
      outcome = await this.engine.play();
    } catch (error: unknown) {
      this.pauseUnlessSuperseded(playRequest);
      throw error;
    } finally {
      this.pendingPlayCount -= 1;
    }
    switch (outcome) {
      case PlayOutcome.STARTED:
        return;
      case PlayOutcome.INTERRUPTED:
        this.pauseUnlessSuperseded(playRequest);
        return;
      default:
        PlayerController.assertNever(outcome);
    }
  }

  private pauseUnlessSuperseded(playRequest: number): void {
    if (playRequest === this.playRequestCount && this.snapshot.state === PlaybackState.PLAYING) {
      this.update({ state: PlaybackState.PAUSED });
    }
  }

  private requestSeek(seconds: number): Promise<void> {
    this.pendingSeekSeconds = seconds;
    this.seekChain ??= this.drainSeeks().finally(() => {
      this.seekChain = null;
    });
    return this.seekChain;
  }

  private async drainSeeks(): Promise<void> {
    while (this.pendingSeekSeconds !== null) {
      const seconds: number = this.pendingSeekSeconds;
      this.pendingSeekSeconds = null;
      await this.engine.seek(seconds);
    }
  }

  private requireLoaded(command: string): void {
    const isLoaded: boolean =
      this.snapshot.state === PlaybackState.PAUSED ||
      this.snapshot.state === PlaybackState.PLAYING ||
      this.snapshot.state === PlaybackState.ENDED;
    if (this.isDisposed || !isLoaded) {
      throw new PlayerStateError(`${command}() needs loaded media, the player is ${this.describeState()}`);
    }
  }

  private describeState(): string {
    return this.isDisposed ? "disposed" : this.snapshot.state;
  }

  private fail(error: unknown): void {
    if (this.isDisposed) {
      return;
    }
    this.engine.pause();
    this.update({ state: PlaybackState.FAILED, error: error instanceof Error ? error : new Error(String(error)) });
  }

  private update(changes: Partial<PlayerSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...changes };
    this.snapshotListeners.notify();
  }

  private static requireValidRate(rate: number): void {
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new RangeError(`playbackRate must be positive and finite, given: ${rate}`);
    }
  }

  private static assertNever(value: never): never {
    throw new TypeError(`Unhandled value: ${String(value)}`);
  }
}
