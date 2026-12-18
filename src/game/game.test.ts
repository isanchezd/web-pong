import { beforeEach, describe, expect, it, vi } from "vitest";

import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants";
import { Game, createGameConfig } from "./game";
import { PONG_SCENE_KEY, PongScene } from "./scenes/pong.scene";

const phaserMock = vi.hoisted(() => {
  class FakePhaserGame {
    public static instances: FakePhaserGame[] = [];
    public readonly config: unknown;
    public pause = vi.fn();
    public resume = vi.fn();
    public destroy = vi.fn();

    constructor(config: unknown) {
      this.config = config;
      FakePhaserGame.instances.push(this);
    }
  }

  class Scene {
    public readonly key: string;

    constructor(key: string) {
      this.key = key;
    }
  }

  return { FakePhaserGame, Scene };
});

// Phaser needs a browser (`window`) to load, so the game is checked against a minimal fake.
vi.mock("phaser", () => ({
  default: {
    AUTO: 0,
    Game: phaserMock.FakePhaserGame,
    Scene: phaserMock.Scene
  }
}));

function createDomElements() {
  return {
    board: {} as HTMLElement,
    counterJ1: { textContent: "" } as HTMLElement,
    counterJ2: { textContent: "" } as HTMLElement
  };
}

describe("Game", () => {
  beforeEach(() => {
    phaserMock.FakePhaserGame.instances.length = 0;
  });

  it("builds a Phaser config with the board container, size and pong scene", () => {
    const domElements = createDomElements();

    const config = createGameConfig(domElements);

    expect(config.type).toBe(0);
    expect(config.parent).toBe(domElements.board);
    expect(config.width).toBe(CANVAS_WIDTH);
    expect(config.height).toBe(CANVAS_HEIGHT);
    expect(config.transparent).toBe(true);
    expect(config.scene).toBeInstanceOf(PongScene);
    expect((config.scene as unknown as { key: string }).key).toBe(PONG_SCENE_KEY);
  });

  it("boots Phaser lazily on run and maps the lifecycle to it", () => {
    const game = new Game(createDomElements());
    expect(phaserMock.FakePhaserGame.instances).toHaveLength(0);

    game.run();
    expect(phaserMock.FakePhaserGame.instances).toHaveLength(1);
    const phaserGame = phaserMock.FakePhaserGame.instances[0]!;

    game.stop();
    expect(phaserGame.pause).toHaveBeenCalledTimes(1);

    game.run();
    expect(phaserMock.FakePhaserGame.instances).toHaveLength(1);
    expect(phaserGame.resume).toHaveBeenCalledTimes(1);

    game.destroy();
    game.destroy();
    expect(phaserGame.destroy).toHaveBeenCalledTimes(1);
    expect(phaserGame.destroy).toHaveBeenCalledWith(true);

    game.run();
    expect(phaserMock.FakePhaserGame.instances).toHaveLength(1);
  });
});
