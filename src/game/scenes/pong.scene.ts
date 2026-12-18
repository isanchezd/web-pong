import Phaser from "phaser";

import { Ball } from "../class/entities/ball";
import { Player } from "../class/entities/player";
import {
  COLOR_BALL,
  COLOR_J1,
  COLOR_J2,
  KEY_CODE_DOWN_J1,
  KEY_CODE_DOWN_J2,
  KEY_CODE_UP_J1,
  KEY_CODE_UP_J2,
  X_BALL,
  X_J1,
  X_J2,
  Y_BALL,
  Y_PLAYER
} from "../constants";
import { BallController } from "../controllers/ball.controller";
import { CounterController } from "../controllers/counter.controller";
import { GameController } from "../controllers/game.controller";
import { PlayerController } from "../controllers/player.controller";
import { KeyboardInput } from "../input/keyboard.input";
import { GameItemRender } from "../renders/game-item.render";

export const PONG_SCENE_KEY = "pong";

export interface ScoreboardElements {
  counterJ1: HTMLElement;
  counterJ2: HTMLElement;
}

export class PongScene extends Phaser.Scene {
  private _scoreboard: ScoreboardElements;
  private _keyboardInput: KeyboardInput | null = null;
  private _gameController: GameController | null = null;

  constructor(scoreboard: ScoreboardElements) {
    super(PONG_SCENE_KEY);
    this._scoreboard = scoreboard;
  }

  public create(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error("Phaser keyboard input is disabled");
    }

    this._keyboardInput = new KeyboardInput(keyboard);

    const player1 = new Player("J1", X_J1, Y_PLAYER, COLOR_J1);
    const player2 = new Player("J2", X_J2, Y_PLAYER, COLOR_J2);
    const ball = new Ball(X_BALL, Y_BALL, COLOR_BALL);

    this._gameController = new GameController(
      new PlayerController(player1, this._keyboardInput, KEY_CODE_UP_J1, KEY_CODE_DOWN_J1),
      new PlayerController(player2, this._keyboardInput, KEY_CODE_UP_J2, KEY_CODE_DOWN_J2),
      new BallController(ball),
      new CounterController(this._scoreboard.counterJ1),
      new CounterController(this._scoreboard.counterJ2),
      {
        player1: new GameItemRender(this._createPlayerView(player1)),
        player2: new GameItemRender(this._createPlayerView(player2)),
        ball: new GameItemRender(this._createBallView(ball))
      }
    );

    // Avoid paddles stuck moving when a key is released while the window is not focused.
    this.game.events.on(Phaser.Core.Events.BLUR, this._onBlur, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this._dispose, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this._dispose, this);
  }

  public override update(_time: number, delta: number): void {
    this._gameController?.update(delta);
  }

  private _createPlayerView(player: Player): Phaser.GameObjects.Rectangle {
    // Top-left origin, so (x, y) has the same meaning as the entity coordinates.
    return this.add
      .rectangle(player.x, player.y, player.width, player.height, toColor(player.color))
      .setOrigin(0, 0);
  }

  private _createBallView(ball: Ball): Phaser.GameObjects.Arc {
    // Circles keep the default centered origin: (x, y) is the ball center.
    return this.add.circle(ball.x, ball.y, ball.radius, toColor(ball.color));
  }

  private _onBlur(): void {
    this._keyboardInput?.reset();
  }

  private _dispose(): void {
    this.game.events.off(Phaser.Core.Events.BLUR, this._onBlur, this);
    this._keyboardInput?.destroy();
    this._keyboardInput = null;
    this._gameController = null;
  }
}

function toColor(cssHexColor: string): number {
  return Phaser.Display.Color.HexStringToColor(cssHexColor).color;
}
