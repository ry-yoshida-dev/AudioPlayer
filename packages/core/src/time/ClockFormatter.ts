/**
 * Formats positions as clock text, such as `1:05` or `1:02:05`.
 */
export class ClockFormatter {
  /**
   * Format a position, padding it to the width of a reference length so that
   * the text keeps its width while the position advances.
   *
   * @param seconds - Position in seconds; negative and non-finite values show as 0.
   * @param referenceSeconds - Length whose hour field the text includes; the position itself when omitted.
   * @returns Whole seconds as `m:ss`, or `h:mm:ss` from one hour.
   */
  format(seconds: number, referenceSeconds: number = seconds): string {
    const wholeSeconds: number = ClockFormatter.wholeSeconds(seconds);
    const hasHours: boolean = Math.max(wholeSeconds, ClockFormatter.wholeSeconds(referenceSeconds)) >= 3600;
    const hours: number = Math.floor(wholeSeconds / 3600);
    const minutes: number = Math.floor((wholeSeconds % 3600) / 60);
    const remainder: string = String(wholeSeconds % 60).padStart(2, "0");
    return hasHours ? `${hours}:${String(minutes).padStart(2, "0")}:${remainder}` : `${minutes}:${remainder}`;
  }

  private static wholeSeconds(seconds: number): number {
    return Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  }
}
