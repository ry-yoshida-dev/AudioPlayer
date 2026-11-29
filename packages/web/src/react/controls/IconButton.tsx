import type { ReactElement } from "react";

import type { IconButtonProps } from "./IconButtonProps.js";

/**
 * Round, borderless button holding a single glyph, named and tooltipped by its label.
 *
 * @param props - Label, glyph, action and state.
 * @returns The button element.
 */
export function IconButton({ label, children, onClick, isDisabled = false }: IconButtonProps): ReactElement {
  return (
    <button type="button" className="apui-button" aria-label={label} title={label} disabled={isDisabled} onClick={onClick}>
      {children}
    </button>
  );
}
