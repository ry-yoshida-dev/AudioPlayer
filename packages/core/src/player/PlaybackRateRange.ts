/**
 * Speeds a speed control offers: every multiple of a step between a minimum and a maximum.
 */
export class PlaybackRateRange {
  /** 0.25× to 2× in steps of 0.05. */
  static readonly STANDARD: PlaybackRateRange = new PlaybackRateRange(0.25, 2, 0.05);

  readonly minimum: number;
  readonly maximum: number;
  readonly step: number;
  private readonly fractionDigits: number;

  /**
   * Create a range.
   *
   * @param minimum - Slowest speed; positive.
   * @param maximum - Fastest speed; greater than the minimum.
   * @param step - Distance between offered speeds; positive.
   * @throws RangeError When a bound or the step is not positive and finite, or the maximum is not above the minimum.
   */
  constructor(minimum: number, maximum: number, step: number) {
    for (const [name, value] of [
      ["minimum", minimum],
      ["maximum", maximum],
      ["step", step],
    ] as const) {
      if (!Number.isFinite(value) || value <= 0) {
        throw new RangeError(`${name} must be positive and finite, given: ${value}`);
      }
    }
    if (maximum <= minimum) {
      throw new RangeError(`maximum (${maximum}) must be greater than minimum (${minimum})`);
    }
    this.minimum = minimum;
    this.maximum = maximum;
    this.step = step;
    this.fractionDigits = PlaybackRateRange.fractionDigitsOf(step);
  }

  /**
   * Nearest offered speed: inside the range and on the step grid from the minimum.
   *
   * @param rate - Any speed.
   * @returns The offered speed, free of floating-point residue such as `1.1500000000000001`.
   */
  snap(rate: number): number {
    const clamped: number = Math.min(Math.max(rate, this.minimum), this.maximum);
    const snapped: number = this.minimum + Math.round((clamped - this.minimum) / this.step) * this.step;
    return Number(Math.min(snapped, this.maximum).toFixed(this.fractionDigits));
  }

  /**
   * Text of a speed with as many decimals as the step, such as `1.05×`, so its width stays put.
   *
   * @param rate - Speed to show.
   * @returns The text.
   */
  format(rate: number): string {
    return `${rate.toFixed(this.fractionDigits)}×`;
  }

  private static fractionDigitsOf(step: number): number {
    const text: string = String(step);
    const exponent: RegExpMatchArray | null = /e-(\d+)$/.exec(text);
    if (exponent?.[1] !== undefined) {
      return Number(exponent[1]);
    }
    return text.split(".")[1]?.length ?? 0;
  }
}
