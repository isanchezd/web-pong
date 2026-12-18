export interface KeyStateReader {
  /**
   * @param code A `KeyboardEvent.code` value, e.g. `KeyQ` or `Semicolon`.
   */
  isDown(code: string): boolean;
}
