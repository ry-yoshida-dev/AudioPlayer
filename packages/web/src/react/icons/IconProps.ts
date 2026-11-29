import type { IconName } from "./IconName.js";

/**
 * Props of {@link Icon}.
 */
export interface IconProps {
  readonly name: IconName;
  /** Width and height in CSS pixels; 24 when omitted. */
  readonly size?: number;
}
