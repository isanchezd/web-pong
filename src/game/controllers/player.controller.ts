import { CANVAS_HEIGHT, PLAYER_HEIGHT, PLAYER_SPEED, Y_PLAYER } from "../constants";
import { Player } from "../class/entities/player";
import { KeyStateReader } from "../interfaces/key-state";

export class PlayerController {
  private _keyCodeUp: string;
  private _keyCodeDown: string;
  private _player: Player;
  private _keyboard: KeyStateReader;

  public get player(): Player {
    return this._player;
  }

  constructor(player: Player, keyboard: KeyStateReader, keyCodeUp: string, keyCodeDown: string) {
    this._player = player;
    this._keyboard = keyboard;
    this._keyCodeUp = keyCodeUp;
    this._keyCodeDown = keyCodeDown;
  }

  public update(): void {
    if (this._keyboard.isDown(this._keyCodeUp)) {
      this._moveUp();
    }
    if (this._keyboard.isDown(this._keyCodeDown)) {
      this._moveDown();
    }
  }

  public reset(): void {
    this._player.y = Y_PLAYER;
  }

  private _moveUp(): void {
    this._player.y = Math.max(0, this._player.y - PLAYER_SPEED);
  }

  private _moveDown(): void {
    this._player.y = Math.min(CANVAS_HEIGHT - PLAYER_HEIGHT, this._player.y + PLAYER_SPEED);
  }

}
