import { FIXED_TIME_STEP_MS, MAX_STEPS_PER_FRAME } from "../constants";
import { BallCollisionHandler } from "../handlers/ball-collision.handler";
import { PointWinner, ScoreHandler } from "../handlers/score.handler";
import { GameState } from "../interfaces/game-state";
import { GameItemRender } from "../renders/game-item.render";
import { BallController } from "./ball.controller";
import { CounterController } from "./counter.controller";
import { PlayerController } from "./player.controller";

// Starting half a step in keeps small frame-time jitter from alternating 0 and 2 steps per frame.
const INITIAL_ACCUMULATOR_MS = FIXED_TIME_STEP_MS / 2;

export interface GameRenders {
  player1: GameItemRender;
  player2: GameItemRender;
  ball: GameItemRender;
}

/**
 * Engine-agnostic game rules. The Phaser scene calls `update(delta)` every frame;
 * the simulation advances in fixed steps of `FIXED_TIME_STEP_MS` so the game
 * plays at the same speed on any display refresh rate.
 */
export class GameController {
  private _player1Controller: PlayerController;
  private _player2Controller: PlayerController;
  private _ballController: BallController;
  private _counterJ1Controller: CounterController;
  private _counterJ2Controller: CounterController;
  private _renders: GameRenders;
  private _accumulatorMs: number;
  private _state: GameState;

  constructor(
    player1Controller: PlayerController,
    player2Controller: PlayerController,
    ballController: BallController,
    counterJ1Controller: CounterController,
    counterJ2Controller: CounterController,
    renders: GameRenders
  ) {
    this._player1Controller = player1Controller;
    this._player2Controller = player2Controller;
    this._ballController = ballController;
    this._counterJ1Controller = counterJ1Controller;
    this._counterJ2Controller = counterJ2Controller;
    this._renders = renders;
    this._accumulatorMs = INITIAL_ACCUMULATOR_MS;
    this._state = {
      player1: this._player1Controller.player,
      player2: this._player2Controller.player,
      ball: this._ballController.ball,
      score: {
        j1: this._counterJ1Controller.point,
        j2: this._counterJ2Controller.point
      }
    };
  }

  public update(deltaMs: number): void {
    this._accumulatorMs += deltaMs;

    let steps = 0;
    while (this._accumulatorMs >= FIXED_TIME_STEP_MS && steps < MAX_STEPS_PER_FRAME) {
      this._step();
      this._accumulatorMs -= FIXED_TIME_STEP_MS;
      steps++;
    }

    if (this._accumulatorMs >= FIXED_TIME_STEP_MS) {
      // Too far behind (e.g. after a long stall): drop the backlog instead of fast-forwarding.
      this._accumulatorMs = INITIAL_ACCUMULATOR_MS;
    }

    this.render();
  }

  public render(): void {
    this._renders.player1.render(this._state.player1);
    this._renders.player2.render(this._state.player2);
    this._renders.ball.render(this._state.ball);
  }

  private _step(): void {
    this._player1Controller.update();
    this._player2Controller.update();
    this._ballController.move();
    BallCollisionHandler.handle(this._ballController, this._player1Controller, this._player2Controller);
    const pointWinner = ScoreHandler.handle(this._state.ball);
    if (pointWinner !== null) {
      this._applyPoint(pointWinner);
    }
  }

  private _applyPoint(pointWinner: PointWinner): void {
    if (pointWinner === "J1") {
      this._state.score.j1 += 1;
      this._counterJ1Controller.setPoint(this._state.score.j1);
      this._ballController.xSpeed = -Math.abs(this._ballController.xSpeed);
    }

    if (pointWinner === "J2") {
      this._state.score.j2 += 1;
      this._counterJ2Controller.setPoint(this._state.score.j2);
      this._ballController.xSpeed = Math.abs(this._ballController.xSpeed);
    }

    this._player1Controller.reset();
    this._player2Controller.reset();
    this._ballController.reset();
  }

}
