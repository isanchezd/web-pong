export interface Render<TEntity> {
  render(entity: TEntity): void;
}

/**
 * Minimal surface of a Phaser Game Object that a render needs.
 * Phaser shapes (`Rectangle`, `Arc`, ...) satisfy it structurally.
 */
export interface PositionableView {
  setPosition(x: number, y: number): unknown;
}
