import type { ChangeEvent, ReactElement } from "react";

import type { SpeedSliderProps } from "./SpeedSliderProps.js";

/**
 * Slider over a range of speeds, with the current speed, such as `1.05×`,
 * next to it. The arrow keys move by one step.
 *
 * @param props - Current speed, range and callback.
 * @returns The slider and its value.
 */
export function SpeedSlider({ playbackRate, range, label, isDisabled, onSelect }: SpeedSliderProps): ReactElement {
  const text: string = range.format(playbackRate);

  const onChange: (event: ChangeEvent<HTMLInputElement>) => void = (event: ChangeEvent<HTMLInputElement>): void => {
    onSelect(range.snap(event.currentTarget.valueAsNumber));
  };

  return (
    <label className="apui-speed" title={label}>
      <input
        type="range"
        className="apui-speed-slider"
        aria-label={label}
        aria-valuetext={text}
        min={range.minimum}
        max={range.maximum}
        step={range.step}
        value={range.snap(playbackRate)}
        disabled={isDisabled}
        onChange={onChange}
      />
      <output className="apui-speed-value" aria-hidden="true">
        {text}
      </output>
    </label>
  );
}
