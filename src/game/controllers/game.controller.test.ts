import { afterEach, describe, expect, it, vi } from "vitest";

import { Ball } from "../class/entities/ball";
import { Player } from "../class/entities/player";
import { FIXED_TIME_STEP_MS, MAX_STEPS_PER_FRAME, Y_PLAYER } from "../constants";
import { BallCollisionHandler } from "../handlers/ball-collision.handler";
import { ScoreHandler } from "../handlers/score.handler";
import { GameItemRender } from "../renders/game-item.render";
import { BallController } from "./ball.controller";
import { CounterController } from "./counter.controller";
import { GameController } from "./game.controller";
import { PlayerController } from "./player.controller";

function createRenderMock(): GameItemRender {
  return { render: vi.fn() } as unknown as GameItemRender;
}

function buildGameController() {
  const player1 = new Player("J1", 0, 100, "#f00");
  const player2 = new Player("J2", 950, 100, "#00f");
  const ball = new Ball(500, 300, "#000", 20);

  const keyboard = { isDown: () => false };
  const player1Controller = new PlayerController(player1, keyboard, "KeyQ", "KeyA");
  const player2Controller = new PlayerController(player2, keyboard, "KeyP", "Semicolon");

  const ballController = {
    ball,
    xSpeed: 4,
    ySpeed: 2,
    move: vi.fn(),
    reset: vi.fn()
  } as unknown as BallController;

  const counterJ1Controller = {
    point: 0,
    setPoint: vi.fn()
  } as unknown as CounterController;

  const counterJ2Controller = {
    point: 0,
    setPoint: vi.fn()
  } as unknown as CounterController;

  const renders = {
    player1: createRenderMock(),
    player2: createRenderMock(),
    ball: createRenderMock()
  };

  const controller = new GameController(
    player1Controller,
    player2Controller,
    ballController,
    counterJ1Controller,
    counterJ2Controller,
    renders
  );

  return {
    controller,
    player1,
    player2,
    ball,
    player1Controller,
    player2Controller,
    ballController,
    counterJ1Controller,
    counterJ2Controller,
    renders
  };
}

describe("GameController", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("runs one simulation step per fixed time step and renders entities", () => {
    const data = buildGameController();

    vi.spyOn(data.player1Controller, "update");
    vi.spyOn(data.player2Controller, "update");
    const collisionSpy = vi.spyOn(BallCollisionHandler, "handle").mockImplementation(() => undefined);
    const scoreSpy = vi.spyOn(ScoreHandler, "handle").mockReturnValue(null);

    data.controller.update(FIXED_TIME_STEP_MS);

    expect(data.player1Controller.update).toHaveBeenCalledTimes(1);
    expect(data.player2Controller.update).toHaveBeenCalledTimes(1);
    expect(data.player1.y).toBe(100);
    expect(data.player2.y).toBe(100);
    expect(data.ballController.move).toHaveBeenCalledTimes(1);
    expect(collisionSpy).toHaveBeenCalledTimes(1);
    expect(scoreSpy).toHaveBeenCalledTimes(1);
    expect(data.renders.player1.render).toHaveBeenCalledWith(data.player1);
    expect(data.renders.player2.render).toHaveBeenCalledWith(data.player2);
    expect(data.renders.ball.render).toHaveBeenCalledWith(data.ball);
  });

  it("keeps the simulation at FPS on high refresh rate displays", () => {
    const data = buildGameController();
    vi.spyOn(BallCollisionHandler, "handle").mockImplementation(() => undefined);
    vi.spyOn(ScoreHandler, "handle").mockReturnValue(null);

    // 120 Hz display: two frames per simulation step.
    for (let frame = 0; frame < 120; frame++) {
      data.controller.update(FIXED_TIME_STEP_MS / 2);
    }

    expect(data.ballController.move).toHaveBeenCalledTimes(60);
    expect(data.renders.ball.render).toHaveBeenCalledTimes(120);
  });

  it("caps simulation steps after a long stall and drops the backlog", () => {
    const data = buildGameController();
    vi.spyOn(BallCollisionHandler, "handle").mockImplementation(() => undefined);
    vi.spyOn(ScoreHandler, "handle").mockReturnValue(null);

    data.controller.update(1000);
    expect(data.ballController.move).toHaveBeenCalledTimes(MAX_STEPS_PER_FRAME);

    data.controller.update(FIXED_TIME_STEP_MS / 4);
    expect(data.ballController.move).toHaveBeenCalledTimes(MAX_STEPS_PER_FRAME);
  });

  it("updates the score and resets both paddles and the ball when J1 scores", () => {
    const data = buildGameController();

    vi.spyOn(BallCollisionHandler, "handle").mockImplementation(() => undefined);
    vi.spyOn(ScoreHandler, "handle").mockReturnValue("J1");

    data.controller.update(FIXED_TIME_STEP_MS);

    expect(data.counterJ1Controller.setPoint).toHaveBeenCalledWith(1);
    expect(data.counterJ2Controller.setPoint).not.toHaveBeenCalled();
    expect(data.player1.y).toBe(Y_PLAYER);
    expect(data.player2.y).toBe(Y_PLAYER);
    expect(data.ballController.reset).toHaveBeenCalledTimes(1);
    expect(data.ballController.xSpeed).toBe(-4);
  });

  it("updates the score and resets both paddles and the ball when J2 scores", () => {
    const data = buildGameController();
    data.ballController.xSpeed = -4;

    vi.spyOn(BallCollisionHandler, "handle").mockImplementation(() => undefined);
    vi.spyOn(ScoreHandler, "handle").mockReturnValue("J2");

    data.controller.update(FIXED_TIME_STEP_MS);

    expect(data.counterJ2Controller.setPoint).toHaveBeenCalledWith(1);
    expect(data.counterJ1Controller.setPoint).not.toHaveBeenCalled();
    expect(data.player1.y).toBe(Y_PLAYER);
    expect(data.player2.y).toBe(Y_PLAYER);
    expect(data.ballController.reset).toHaveBeenCalledTimes(1);
    expect(data.ballController.xSpeed).toBe(4);
  });
});
