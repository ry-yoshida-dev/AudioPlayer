import type { ChangeEvent, CSSProperties, KeyboardEvent, ReactElement } from "react";

import type { SeekBarProps } from "./SeekBarProps.js";

/**
 * Slider over the whole track showing the position; click, drag or use the
 * arrow keys to seek. The player coalesces the seeks a drag produces.
 *
 * @param props - Player, snapshot and formatting.
 * @returns The slider element.
 */
export function SeekBar({ controller, snapshot, formatter, label, arrowStepSeconds, isDisabled }: SeekBarProps): ReactElement {
  const ratio: number = snapshot.durationSeconds > 0 ? snapshot.positionSeconds / snapshot.durationSeconds : 0;

  const onChange: (event: ChangeEvent<HTMLInputElement>) => void = (event: ChangeEvent<HTMLInputElement>): void => {
    void controller?.seekToSeconds(event.currentTarget.valueAsNumber);
  };

  const onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void = (event: KeyboardEvent<HTMLInputElement>): void => {
    const deltaSeconds: number | null = arrowDeltaOf(event.key, arrowStepSeconds);
    if (deltaSeconds === null || controller === null) {
      return;
    }
    // The native step of a seconds slider is far too fine; jump by a fixed duration instead.
    event.preventDefault();
    event.stopPropagation();
    void controller.seekBy(deltaSeconds);
  };

  return (
    <input
      type="range"
      className="apui-seek"
      aria-label={label}
      title={label}
      aria-valuetext={`${formatter.format(snapshot.positionSeconds, snapshot.durationSeconds)} / ${formatter.format(snapshot.durationSeconds)}`}
      min={0}
      max={Math.max(snapshot.durationSeconds, Number.EPSILON)}
      step="any"
      value={snapshot.positionSeconds}
      disabled={isDisabled}
      style={{ "--apui-progress": `${ratio * 100}%` } as CSSProperties}
      onChange={onChange}
      onKeyDown={onKeyDown}
    />
  );
}

function arrowDeltaOf(key: string, stepSeconds: number): number | null {
  switch (key) {
    case "ArrowLeft":
    case "ArrowDown":
      return -stepSeconds;
    case "ArrowRight":
    case "ArrowUp":
      return stepSeconds;
    default:
      return null;
  }
}
