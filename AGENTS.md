# AGENTS.md

## Project
- Single-package browser Pong app using npm, Vite, TypeScript, and Phaser 4; Node `^20.19.0` or `>=22.12.0` per `README.md`.
- Runtime entrypoint is `src/index.html` -> `src/main.ts` -> `Game` in `src/game/game.ts` -> `PongScene` in `src/game/scenes/pong.scene.ts`.
- `main.ts` wires hardcoded DOM IDs: `board` (container where Phaser inserts the canvas), `counter-J1`, and `counter-J2` (HTML scoreboard); keep these in sync with `src/index.html`.

## Commands
- Install: `npm install`.
- Dev server: `npm run start` (`vite`).
- Main verification for app changes: `npm run build`; it writes ignored artifacts under `dist/`.
- Unit tests: `npm test` (`vitest run`).
- Interactive tests: `npm run test:watch` (`vitest`).
- There is no configured lint or format script.

## Implementation Notes
- Game constants, canvas size, colors, speeds, and keyboard codes live in `src/game/constants.ts`; controls use `KeyboardEvent.code` values like `KeyQ` and `Semicolon`.
- Phaser drives the loop: `PongScene.update()` calls `GameController.update(delta)`, which advances the simulation in fixed steps of `FIXED_TIME_STEP_MS` (`1000 / FPS`).
- Only `game.ts` and `scenes/` import Phaser at runtime. Controllers, handlers, entities, renders, and `input/keyboard.input.ts` stay engine-agnostic (they reach Phaser objects only through small structural interfaces) so they run in Vitest's `node` environment.
- Phaser cannot load in Node (it needs `window`); tests that import `game.ts` or `scenes/` must `vi.mock("phaser", ...)`.
- Keyboard input tracks `KeyboardEvent.code` through the Phaser keyboard plugin's `keydown`/`keyup` events, not Phaser `Key` objects (those match layout-dependent `keyCode`).
- `tsconfig.json` sets `skipLibCheck` because Phaser's bundled typings do not pass TypeScript 6 checks.
- Work in `src/`; do not edit generated `dist/` output.
- `package-lock.json` is tracked in this repository.
