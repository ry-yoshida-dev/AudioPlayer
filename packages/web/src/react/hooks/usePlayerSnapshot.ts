import { useSyncExternalStore } from "react";
import { PlaybackState } from "@audio-player/core";
import type { PlayerController, PlayerSnapshot, Unsubscribe } from "@audio-player/core";

const IDLE_SNAPSHOT: PlayerSnapshot = {
  state: PlaybackState.IDLE,
  durationSeconds: 0,
  positionSeconds: 0,
  playbackRate: 1,
  error: null,
};

const subscribeNothing: (listener: () => void) => Unsubscribe = (): Unsubscribe => () => undefined;
const idleSnapshot: () => PlayerSnapshot = (): PlayerSnapshot => IDLE_SNAPSHOT;

/**
 * Snapshot of a controller, re-rendering on every change.
 *
 * @param controller - Player to observe, or null before it exists.
 * @returns The current snapshot, or an idle one without a controller.
 */
export function usePlayerSnapshot(controller: PlayerController | null): PlayerSnapshot {
  return useSyncExternalStore(controller?.subscribe ?? subscribeNothing, controller?.getSnapshot ?? idleSnapshot);
}
