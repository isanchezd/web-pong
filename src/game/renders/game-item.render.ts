import { GameItem } from "../class/abstracts/game-item";
import { PositionableView, Render } from "../interfaces/render";

/**
 * Syncs a Phaser Game Object with the position of a game entity.
 * Size, color and origin are set once when the Game Object is created in the scene.
 */
export class GameItemRender implements Render<GameItem> {
  private _view: PositionableView;

  constructor(view: PositionableView) {
    this._view = view;
  }

  public render(item: GameItem): void {
    this._view.setPosition(item.x, item.y);
  }
}
