import type { ReactNode } from "react";

/**
 * Props of {@link IconButton}.
 */
export interface IconButtonProps {
  /** Accessible name and tooltip, including the shortcut. */
  readonly label: string;
  readonly children: ReactNode;
  readonly onClick: () => void;
  readonly isDisabled?: boolean;
}
