import Phaser from 'phaser';

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants';
import { PongScene, ScoreboardElements } from './scenes/pong.scene';

export interface GameDomElements extends ScoreboardElements {
  /** Container where Phaser inserts the game canvas. */
  board: HTMLElement;
}

export function createGameConfig(domElements: GameDomElements): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    title: 'Web Pong',
    parent: domElements.board,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    transparent: true,
    scene: new PongScene({
      counterJ1: domElements.counterJ1,
      counterJ2: domElements.counterJ2
    })
  };
}

export class Game {
    private _config: Phaser.Types.Core.GameConfig;
    private _phaserGame: Phaser.Game | null;
    private _isDestroyed: boolean;

    constructor(domElements: GameDomElements) {
        this._config = createGameConfig(domElements);
        this._phaserGame = null;
        this._isDestroyed = false;
    }

    public run(): void {
        if (this._isDestroyed) {
          return;
        }

        if (this._phaserGame === null) {
          this._phaserGame = new Phaser.Game(this._config);
          return;
        }

        this._phaserGame.resume();
    }

    public stop(): void {
      this._phaserGame?.pause();
    }

    public destroy(): void {
      if (this._isDestroyed) {
        return;
      }

      this._phaserGame?.destroy(true);
      this._phaserGame = null;
      this._isDestroyed = true;
    }

}
