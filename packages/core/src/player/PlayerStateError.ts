/**
 * Raised when a command needs a state the player is not in, such as seeking before loading.
 */
export class PlayerStateError extends Error {
  override readonly name: string = "PlayerStateError";
}
