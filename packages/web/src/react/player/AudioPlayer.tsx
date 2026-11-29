import { useImperativeHandle, useMemo } from "react";
import type { KeyboardEvent, ReactElement } from "react";
import { ClockFormatter, PlaybackRateRange, PlaybackState } from "@audio-player/core";
import type { PlayerController } from "@audio-player/core";
import type { PlayerSnapshot } from "@audio-player/core";

import { IconButton } from "../controls/IconButton.js";
import { SeekBar } from "../controls/SeekBar.js";
import { SpeedSlider } from "../controls/SpeedSlider.js";
import { useAudioPlayer } from "../hooks/useAudioPlayer.js";
import { usePlayerSnapshot } from "../hooks/usePlayerSnapshot.js";
import { Icon } from "../icons/Icon.js";
import { IconName } from "../icons/IconName.js";
import { playerStyleSheet } from "../styles/styleSheet.js";
import type { AudioPlayerProps } from "./AudioPlayerProps.js";
import { defaultPlayerLabels } from "./defaultPlayerLabels.js";
import type { PlayerLabels } from "./PlayerLabels.js";

const PLAY_SHORTCUT: string = "Space";
const FORMATTER: ClockFormatter = new ClockFormatter();

/**
 * Audio player bar: play/pause button, elapsed time, seek bar, total time and
 * speed slider, with a status line for loading and failures.
 *
 * With focus inside the player, Space or K plays and pauses, and the arrow
 * keys jump backward and forward.
 *
 * @param props - Source, settings and callbacks.
 * @returns The player element.
 */
export function AudioPlayer(props: AudioPlayerProps): ReactElement {
  const { source, initialPlaybackRate = 1, playbackRateRange = PlaybackRateRange.STANDARD, arrowStepSeconds = 5 } = props;
  const labels: PlayerLabels = useMemo((): PlayerLabels => ({ ...defaultPlayerLabels, ...props.labels }), [props.labels]);
  const controller: PlayerController | null = useAudioPlayer(source, initialPlaybackRate, props.onError);
  const snapshot: PlayerSnapshot = usePlayerSnapshot(controller);
  useImperativeHandle<PlayerController | null, PlayerController | null>(props.ref, () => controller, [controller]);

  const isLoaded: boolean = isLoadedState(snapshot.state);
  const playLabel: string = `${playLabelOf(snapshot.state, labels)} ${labels.shortcut(PLAY_SHORTCUT)}`;

  const onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (controller === null || !isLoaded || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    switch (event.key) {
      case " ":
      case "k":
      case "K":
        // A focused button already answers Space with a click.
        if (event.key === " " && event.target instanceof HTMLButtonElement) {
          return;
        }
        event.preventDefault();
        void controller.togglePlayback();
        return;
      case "ArrowLeft":
      case "ArrowRight":
        if (event.target instanceof HTMLInputElement) {
          return;
        }
        event.preventDefault();
        void controller.seekBy(event.key === "ArrowLeft" ? -arrowStepSeconds : arrowStepSeconds);
        return;
      default:
        return;
    }
  };

  return (
    <div
      className={props.className === undefined ? "apui-root" : `apui-root ${props.className}`}
      style={props.style}
      role="group"
      aria-label={labels.player}
      aria-busy={snapshot.state === PlaybackState.LOADING}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <style>{playerStyleSheet}</style>
      <div className="apui-row">
        <IconButton label={playLabel} isDisabled={!isLoaded} onClick={() => void controller?.togglePlayback()}>
          <Icon name={playIconOf(snapshot.state)} size={22} />
        </IconButton>
        <span className="apui-time">{FORMATTER.format(snapshot.positionSeconds, snapshot.durationSeconds)}</span>
        <SeekBar
          controller={controller}
          snapshot={snapshot}
          formatter={FORMATTER}
          label={labels.seek}
          arrowStepSeconds={arrowStepSeconds}
          isDisabled={!isLoaded}
        />
        <span className="apui-time">{FORMATTER.format(snapshot.durationSeconds)}</span>
        <SpeedSlider
          playbackRate={snapshot.playbackRate}
          range={playbackRateRange}
          label={labels.playbackRate}
          isDisabled={!isLoaded}
          onSelect={(rate: number) => controller?.setPlaybackRate(rate)}
        />
      </div>
      <p className="apui-status" role="status" data-failed={snapshot.state === PlaybackState.FAILED}>
        {statusTextOf(snapshot, labels)}
      </p>
    </div>
  );
}

function isLoadedState(state: PlaybackState): boolean {
  switch (state) {
    case PlaybackState.PAUSED:
    case PlaybackState.PLAYING:
    case PlaybackState.ENDED:
      return true;
    case PlaybackState.IDLE:
    case PlaybackState.LOADING:
    case PlaybackState.FAILED:
      return false;
    default:
      return assertNever(state);
  }
}

function playLabelOf(state: PlaybackState, labels: PlayerLabels): string {
  switch (state) {
    case PlaybackState.PLAYING:
      return labels.pause;
    case PlaybackState.ENDED:
      return labels.replay;
    case PlaybackState.IDLE:
    case PlaybackState.LOADING:
    case PlaybackState.PAUSED:
    case PlaybackState.FAILED:
      return labels.play;
    default:
      return assertNever(state);
  }
}

function playIconOf(state: PlaybackState): IconName {
  switch (state) {
    case PlaybackState.PLAYING:
      return IconName.PAUSE;
    case PlaybackState.ENDED:
      return IconName.REPLAY;
    case PlaybackState.IDLE:
    case PlaybackState.LOADING:
    case PlaybackState.PAUSED:
    case PlaybackState.FAILED:
      return IconName.PLAY;
    default:
      return assertNever(state);
  }
}

function statusTextOf(snapshot: PlayerSnapshot, labels: PlayerLabels): string {
  switch (snapshot.state) {
    case PlaybackState.IDLE:
    case PlaybackState.LOADING:
      return labels.loading;
    case PlaybackState.FAILED:
      return snapshot.error === null ? labels.failed : `${labels.failed}: ${snapshot.error.message}`;
    case PlaybackState.PAUSED:
    case PlaybackState.PLAYING:
    case PlaybackState.ENDED:
      return "";
    default:
      return assertNever(snapshot.state);
  }
}

function assertNever(value: never): never {
  throw new TypeError(`Unhandled playback state: ${String(value)}`);
}
