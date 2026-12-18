import { KeyStateReader } from "../interfaces/key-state";

type KeyboardListener = (event: KeyboardEvent) => void;

/**
 * Minimal surface of `Phaser.Input.Keyboard.KeyboardPlugin` used by the game.
 */
export interface KeyboardEventSource {
  on(event: string, fn: KeyboardListener, context?: unknown): unknown;
  off(event: string, fn: KeyboardListener, context?: unknown): unknown;
}

// Values of Phaser.Input.Keyboard.Events.ANY_KEY_DOWN / ANY_KEY_UP.
// Kept as literals so this module does not load Phaser at runtime.
export const ANY_KEY_DOWN_EVENT = "keydown";
export const ANY_KEY_UP_EVENT = "keyup";

/**
 * Tracks pressed keys by `KeyboardEvent.code` (physical key position) using the
 * Phaser keyboard plugin as event source. Phaser `Key` objects match on `keyCode`,
 * which depends on the keyboard layout, so the game keeps `code` semantics here.
 */
export class KeyboardInput implements KeyStateReader {
  private _keyboard: KeyboardEventSource;
  private _pressedKeys: Set<string> = new Set();
  private _isDestroyed: boolean = false;

  constructor(keyboard: KeyboardEventSource) {
    this._keyboard = keyboard;
    this._keyboard.on(ANY_KEY_DOWN_EVENT, this._onKeyDown);
    this._keyboard.on(ANY_KEY_UP_EVENT, this._onKeyUp);
  }

  public isDown(code: string): boolean {
    return this._pressedKeys.has(code);
  }

  public reset(): void {
    this._pressedKeys.clear();
  }

  public destroy(): void {
    if (this._isDestroyed) {
      return;
    }

    this._keyboard.off(ANY_KEY_DOWN_EVENT, this._onKeyDown);
    this._keyboard.off(ANY_KEY_UP_EVENT, this._onKeyUp);
    this.reset();
    this._isDestroyed = true;
  }

  private _onKeyDown = (event: KeyboardEvent): void => {
    this._pressedKeys.add(event.code);
  };

  private _onKeyUp = (event: KeyboardEvent): void => {
    this._pressedKeys.delete(event.code);
  };
}
