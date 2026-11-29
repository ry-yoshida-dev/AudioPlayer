import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PlaybackState, PlayerController, PlayerStateError, PlayOutcome } from "../src/index.js";
import { FakePlaybackEngine } from "./support/FakePlaybackEngine.js";

async function loaded(engine: FakePlaybackEngine, playbackRate?: number): Promise<PlayerController> {
  const controller: PlayerController = new PlayerController(playbackRate === undefined ? { engine } : { engine, playbackRate });
  await controller.load();
  return controller;
}

describe("PlayerController", () => {
  it("loads paused at the start with the media duration and the initial rate", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(120);
    const controller: PlayerController = await loaded(engine, 1.5);
    assert.deepEqual(controller.getSnapshot(), {
      state: PlaybackState.PAUSED,
      durationSeconds: 120,
      positionSeconds: 0,
      playbackRate: 1.5,
      error: null,
    });
    assert.deepEqual(engine.rates, [1.5]);
  });

  it("rejects commands before loading and a second load", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = new PlayerController({ engine });
    await assert.rejects(controller.play(), PlayerStateError);
    assert.throws(() => controller.pause(), PlayerStateError);
    await controller.load();
    await assert.rejects(controller.load(), PlayerStateError);
  });

  it("fails on a media without a positive duration", async () => {
    const controller: PlayerController = new PlayerController({ engine: new FakePlaybackEngine(Number.POSITIVE_INFINITY) });
    await assert.rejects(controller.load(), RangeError);
    assert.equal(controller.getSnapshot().state, PlaybackState.FAILED);
    assert.ok(controller.getSnapshot().error instanceof RangeError);
  });

  it("plays, pauses and toggles", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = await loaded(engine);
    await controller.play();
    assert.equal(controller.getSnapshot().state, PlaybackState.PLAYING);
    assert.ok(engine.isPlaying);
    await controller.togglePlayback();
    assert.equal(controller.getSnapshot().state, PlaybackState.PAUSED);
    assert.ok(!engine.isPlaying);
    await controller.togglePlayback();
    assert.equal(controller.getSnapshot().state, PlaybackState.PLAYING);
  });

  it("returns to paused when the engine interrupts a play request", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    engine.playOutcome = PlayOutcome.INTERRUPTED;
    const controller: PlayerController = await loaded(engine);
    await controller.play();
    assert.equal(controller.getSnapshot().state, PlaybackState.PAUSED);
  });

  it("clamps seeks into the media", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = await loaded(engine);
    await controller.seekToSeconds(25);
    assert.equal(controller.getSnapshot().positionSeconds, 10);
    await controller.seekBy(-30);
    assert.equal(controller.getSnapshot().positionSeconds, 0);
    assert.deepEqual(engine.seeks, [10, 0]);
    await assert.rejects(controller.seekToSeconds(Number.NaN), RangeError);
  });

  it("coalesces seeks issued while one runs into the latest", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10, true);
    const controller: PlayerController = await loaded(engine);
    const first: Promise<void> = controller.seekToSeconds(1);
    void controller.seekToSeconds(2);
    const last: Promise<void> = controller.seekToSeconds(3);
    assert.equal(controller.getSnapshot().positionSeconds, 3);
    engine.events.onPositionChange(1);
    assert.equal(controller.getSnapshot().positionSeconds, 3, "positions reported mid-seek are ignored");
    engine.finishSeek();
    await Promise.resolve();
    engine.finishSeek();
    await Promise.all([first, last]);
    assert.deepEqual(engine.seeks, [1, 3]);
  });

  it("follows engine positions, external play state and the end", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = await loaded(engine);
    engine.events.onPlayingChange(true);
    assert.equal(controller.getSnapshot().state, PlaybackState.PLAYING);
    engine.events.onPositionChange(4.5);
    assert.equal(controller.getSnapshot().positionSeconds, 4.5);
    engine.events.onPlayingChange(false);
    assert.equal(controller.getSnapshot().state, PlaybackState.PAUSED);
    engine.events.onEnded();
    assert.equal(controller.getSnapshot().state, PlaybackState.ENDED);
    assert.equal(controller.getSnapshot().positionSeconds, 10);
  });

  it("restarts from the beginning when played after the end", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = await loaded(engine);
    engine.events.onEnded();
    await controller.play();
    assert.deepEqual(engine.seeks, [0]);
    assert.equal(controller.getSnapshot().state, PlaybackState.PLAYING);
    assert.equal(controller.getSnapshot().positionSeconds, 0);
  });

  it("sets the rate, rejecting invalid ones", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = await loaded(engine);
    controller.setPlaybackRate(2);
    assert.equal(controller.getSnapshot().playbackRate, 2);
    assert.deepEqual(engine.rates, [1, 2]);
    assert.throws(() => controller.setPlaybackRate(0), RangeError);
    assert.throws(() => new PlayerController({ engine, playbackRate: -1 }), RangeError);
  });

  it("fails on engine errors", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = await loaded(engine);
    await controller.play();
    const error: Error = new Error("network");
    engine.events.onError(error);
    assert.equal(controller.getSnapshot().state, PlaybackState.FAILED);
    assert.equal(controller.getSnapshot().error, error);
    assert.ok(!engine.isPlaying);
    await assert.rejects(controller.play(), PlayerStateError);
  });

  it("disposes the engine and stops notifying", async () => {
    const engine: FakePlaybackEngine = new FakePlaybackEngine(10);
    const controller: PlayerController = await loaded(engine);
    let notifications: number = 0;
    controller.subscribe(() => {
      notifications += 1;
    });
    controller.dispose();
    engine.events.onPositionChange(3);
    assert.ok(engine.isDisposed);
    assert.equal(notifications, 0);
    await assert.rejects(controller.play(), PlayerStateError);
  });
});
