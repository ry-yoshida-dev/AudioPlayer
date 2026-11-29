import { useEffect, useRef, useState } from "react";
import { PlayerController } from "@audio-player/core";

import { HtmlAudioPlaybackEngine } from "../../engine/HtmlAudioPlaybackEngine.js";
import type { AudioSource } from "../../source/AudioSource.js";

/**
 * Create, load and dispose a {@link PlayerController} for a source.
 *
 * The controller is rebuilt when the source changes; the initial rate is read
 * only when it is built.
 *
 * @param source - Audio to play.
 * @param initialPlaybackRate - Speed of each new controller.
 * @param onError - Called when loading or playback fails.
 * @returns The controller of the current source, or null before the first effect.
 */
export function useAudioPlayer(
  source: AudioSource,
  initialPlaybackRate: number,
  onError: ((error: Error) => void) | undefined,
): PlayerController | null {
  const [controller, setController] = useState<PlayerController | null>(null);
  const initialPlaybackRateRef: { current: number } = useRef<number>(initialPlaybackRate);
  initialPlaybackRateRef.current = initialPlaybackRate;
  const onErrorRef: { current: ((error: Error) => void) | undefined } = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    const created: PlayerController = new PlayerController({
      engine: new HtmlAudioPlaybackEngine(source),
      playbackRate: initialPlaybackRateRef.current,
    });
    let reportedError: Error | null = null;
    const unsubscribe: () => void = created.subscribe(() => {
      const error: Error | null = created.getSnapshot().error;
      if (error !== null && error !== reportedError) {
        reportedError = error;
        onErrorRef.current?.(error);
      }
    });
    setController(created);
    created.load().catch(() => undefined);
    return () => {
      unsubscribe();
      created.dispose();
    };
  }, [source]);

  return controller;
}
