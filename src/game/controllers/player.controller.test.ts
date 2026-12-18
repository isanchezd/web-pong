import { describe, expect, it } from "vitest";

import { Player } from "../class/entities/player";
import { CANVAS_HEIGHT, PLAYER_HEIGHT, PLAYER_SPEED } from "../constants";
import { KeyStateReader } from "../interfaces/key-state";
import { PlayerController } from "./player.controller";

function createKeyboard(...pressedCodes: string[]): KeyStateReader {
  const pressed = new Set(pressedCodes);
  return { isDown: (code: string) => pressed.has(code) };
}

describe("PlayerController", () => {
  it("moves player up when up key is pressed", () => {
    const player = new Player("J1", 0, 200, "#fff");
    const controller = new PlayerController(player, createKeyboard("KeyQ"), "KeyQ", "KeyA");

    controller.update();

    expect(player.y).toBe(200 - PLAYER_SPEED);
  });

  it("clamps player at top limit", () => {
    const player = new Player("J1", 0, 5, "#fff");
    const controller = new PlayerController(player, createKeyboard("KeyQ"), "KeyQ", "KeyA");

    controller.update();

    expect(player.y).toBe(0);
  });

  it("moves player down and clamps at bottom limit", () => {
    const bottomLimit = CANVAS_HEIGHT - PLAYER_HEIGHT;
    const player = new Player("J1", 0, bottomLimit - 5, "#fff");
    const controller = new PlayerController(player, createKeyboard("KeyA"), "KeyQ", "KeyA");

    controller.update();

    expect(player.y).toBe(bottomLimit);
  });

  it("ignores keys bound to other players", () => {
    const player = new Player("J1", 0, 200, "#fff");
    const controller = new PlayerController(player, createKeyboard("KeyP", "Semicolon"), "KeyQ", "KeyA");

    controller.update();

    expect(player.y).toBe(200);
  });
});
