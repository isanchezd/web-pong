import { describe, expect, it, vi } from "vitest";

import { Ball } from "../class/entities/ball";
import { Player } from "../class/entities/player";
import { GameItemRender } from "./game-item.render";

describe("GameItemRender", () => {
  it("moves the view to the player coordinates", () => {
    const view = { setPosition: vi.fn() };
    const render = new GameItemRender(view);

    render.render(new Player("J1", 10, 20, "#FF2D00"));

    expect(view.setPosition).toHaveBeenCalledWith(10, 20);
  });

  it("moves the view to the ball coordinates", () => {
    const view = { setPosition: vi.fn() };
    const render = new GameItemRender(view);

    render.render(new Ball(50, 60, "#000", 20));

    expect(view.setPosition).toHaveBeenCalledWith(50, 60);
  });
});
