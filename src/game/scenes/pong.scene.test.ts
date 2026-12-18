import { describe, expect, it, vi } from "vitest";

import {
  BALL_SPEED,
  FIXED_TIME_STEP_MS,
  PLAYER_HEIGHT,
  PLAYER_SPEED,
  PLAYER_WIDTH,
  RADIUS_BALL,
  X_BALL,
  X_J1,
  X_J2,
  Y_BALL,
  Y_PLAYER
} from "../constants";
import { PongScene } from "./pong.scene";

// Phaser needs a browser (`window`) to load, so the scene runs against a minimal fake.
vi.mock("phaser", () => {
  class Scene {
    public readonly key: string;

    constructor(key: string) {
      this.key = key;
    }
  }

  return {
    default: {
      Scene,
      Core: { Events: { BLUR: "blur" } },
      Scenes: { Events: { SHUTDOWN: "shutdown", DESTROY: "destroy" } },
      Display: {
        Color: {
          HexStringToColor: (hex: string) => {
            const digits = hex.replace("#", "");
            const full = digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits;
            return { color: parseInt(full, 16) };
          }
        }
      }
    }
  };
});

type Listener = (...args: unknown[]) => void;

class FakeEmitter {
  private _listeners: { event: string; fn: Listener; context: unknown; once: boolean }[] = [];

  public on(event: string, fn: Listener, context?: unknown): this {
    this._listeners.push({ event, fn, context, once: false });
    return this;
  }

  public once(event: string, fn: Listener, context?: unknown): this {
    this._listeners.push({ event, fn, context, once: true });
    return this;
  }

  public off(event: string, fn: Listener, context?: unknown): this {
    this._listeners = this._listeners.filter(
      (l) => !(l.event === event && l.fn === fn && (context === undefined || l.context === context))
    );
    return this;
  }

  public emit(event: string, ...args: unknown[]): void {
    for (const listener of [...this._listeners]) {
      if (listener.event !== event) {
        continue;
      }
      if (listener.once) {
        this.off(event, listener.fn, listener.context);
      }
      listener.fn.apply(listener.context, args);
    }
  }

  public listenerCount(event: string): number {
    return this._listeners.filter((l) => l.event === event).length;
  }
}

function createShape() {
  const shape = {
    setOrigin: vi.fn(() => shape),
    setPosition: vi.fn(() => shape)
  };
  return shape;
}

function buildScene(options: { keyboardEnabled?: boolean } = {}) {
  const counterJ1 = { textContent: "" } as HTMLElement;
  const counterJ2 = { textContent: "" } as HTMLElement;
  const keyboard = new FakeEmitter();
  const gameEvents = new FakeEmitter();
  const sceneEvents = new FakeEmitter();
  const rectangles: ReturnType<typeof createShape>[] = [];
  const circles: ReturnType<typeof createShape>[] = [];

  const add = {
    rectangle: vi.fn(() => {
      const shape = createShape();
      rectangles.push(shape);
      return shape;
    }),
    circle: vi.fn(() => {
      const shape = createShape();
      circles.push(shape);
      return shape;
    })
  };

  const scene = new PongScene({ counterJ1, counterJ2 });
  Object.assign(scene, {
    add,
    input: { keyboard: options.keyboardEnabled === false ? null : keyboard },
    game: { events: gameEvents },
    events: sceneEvents
  });

  const pressKey = (code: string): void => keyboard.emit("keydown", { code });
  const releaseKey = (code: string): void => keyboard.emit("keyup", { code });
  const step = (): void => scene.update(0, FIXED_TIME_STEP_MS);

  return { scene, counterJ1, counterJ2, keyboard, gameEvents, sceneEvents, add, rectangles, circles, pressKey, releaseKey, step };
}

describe("PongScene", () => {
  it("creates paddles, ball and scoreboard on create", () => {
    const data = buildScene();

    data.scene.create();

    expect(data.counterJ1.textContent).toBe("0");
    expect(data.counterJ2.textContent).toBe("0");
    expect(data.add.rectangle).toHaveBeenNthCalledWith(1, X_J1, Y_PLAYER, PLAYER_WIDTH, PLAYER_HEIGHT, 0xff2d00);
    expect(data.add.rectangle).toHaveBeenNthCalledWith(2, X_J2, Y_PLAYER, PLAYER_WIDTH, PLAYER_HEIGHT, 0x0049ff);
    expect(data.rectangles[0]?.setOrigin).toHaveBeenCalledWith(0, 0);
    expect(data.rectangles[1]?.setOrigin).toHaveBeenCalledWith(0, 0);
    expect(data.add.circle).toHaveBeenCalledWith(X_BALL, Y_BALL, RADIUS_BALL, 0x000000);
  });

  it("advances the ball and moves paddles with the configured keys", () => {
    const data = buildScene();
    data.scene.create();

    data.pressKey("KeyQ");
    data.pressKey("Semicolon");
    data.step();

    expect(data.rectangles[0]?.setPosition).toHaveBeenLastCalledWith(X_J1, Y_PLAYER - PLAYER_SPEED);
    expect(data.rectangles[1]?.setPosition).toHaveBeenLastCalledWith(X_J2, Y_PLAYER + PLAYER_SPEED);
    expect(data.circles[0]?.setPosition).toHaveBeenLastCalledWith(X_BALL + BALL_SPEED, Y_BALL + BALL_SPEED);

    data.releaseKey("KeyQ");
    data.step();

    expect(data.rectangles[0]?.setPosition).toHaveBeenLastCalledWith(X_J1, Y_PLAYER - PLAYER_SPEED);
  });

  it("releases pressed keys when the game window loses focus", () => {
    const data = buildScene();
    data.scene.create();

    data.pressKey("KeyA");
    data.step();
    data.gameEvents.emit("blur");
    data.step();

    expect(data.rectangles[0]?.setPosition).toHaveBeenLastCalledWith(X_J1, Y_PLAYER + PLAYER_SPEED);
  });

  it("removes listeners and stops updating on shutdown", () => {
    const data = buildScene();
    data.scene.create();

    data.sceneEvents.emit("shutdown");

    expect(data.keyboard.listenerCount("keydown")).toBe(0);
    expect(data.keyboard.listenerCount("keyup")).toBe(0);
    expect(data.gameEvents.listenerCount("blur")).toBe(0);

    const callsBefore = data.circles[0]?.setPosition.mock.calls.length;
    data.step();
    expect(data.circles[0]?.setPosition.mock.calls.length).toBe(callsBefore);
  });

  it("fails fast when Phaser keyboard input is disabled", () => {
    const data = buildScene({ keyboardEnabled: false });

    expect(() => data.scene.create()).toThrow("Phaser keyboard input is disabled");
  });
});
