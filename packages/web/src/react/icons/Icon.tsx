import type { ReactElement } from "react";

import { IconName } from "./IconName.js";
import type { IconProps } from "./IconProps.js";

/**
 * Glyph of a built-in control, drawn in the current text color.
 *
 * @param props - Glyph and size.
 * @returns The SVG element.
 */
export function Icon({ name, size = 24 }: IconProps): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {glyphOf(name)}
    </svg>
  );
}

function glyphOf(name: IconName): ReactElement {
  switch (name) {
    case IconName.PLAY:
      return <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />;
    case IconName.PAUSE:
      return (
        <g fill="currentColor" stroke="none">
          <rect x="6" y="4.5" width="4" height="15" rx="1" />
          <rect x="14" y="4.5" width="4" height="15" rx="1" />
        </g>
      );
    case IconName.REPLAY:
      return (
        <g>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </g>
      );
    default:
      return assertNever(name);
  }
}

function assertNever(value: never): never {
  throw new TypeError(`Unhandled icon: ${String(value)}`);
}
