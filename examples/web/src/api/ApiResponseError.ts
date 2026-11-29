/**
 * Raised when the server answers with an error status or an unexpected body.
 */
export class ApiResponseError extends Error {
  override readonly name: string = "ApiResponseError";
}
