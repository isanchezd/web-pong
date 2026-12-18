// Canvas Size
export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 600;

// Rendering game settings
export const FPS: number = 60;
// The simulation advances in fixed steps of 1000 / FPS ms, independent of the display refresh rate.
export const FIXED_TIME_STEP_MS: number = 1000 / FPS;
// Upper bound of simulation steps per rendered frame, so a long stall cannot trigger a catch-up spiral.
export const MAX_STEPS_PER_FRAME: number = 5;
export const BALL_SPEED: number = 2;
export const PLAYER_SPEED: number = 15;


//Game items  Size
export const PLAYER_WIDTH: number = 50;
export const PLAYER_HEIGHT: number = 160;
export const BALL_WIDTH: number = 50;
export const BALL_HEIGHT: number = 50;
export const RADIUS_BALL: number = 20;

//Game Items coordinates
export const X_J1: number = 0;
export const X_J2: number = ((CANVAS_WIDTH * 95) / 100);
export const Y_PLAYER: number = (CANVAS_HEIGHT / 2 ) - (PLAYER_HEIGHT / 2);
export const X_BALL: number = ((CANVAS_WIDTH * 50) / 100);
export const Y_BALL: number = (CANVAS_HEIGHT / 2);

// Game Items color
export const COLOR_J1: string = '#FF2D00';
export const COLOR_J2: string = '#0049FF';
export const COLOR_BALL: string = '#000';

//Keycodes for the control game items
export const KEY_CODE_UP_J1: string = 'KeyQ';
export const KEY_CODE_DOWN_J1: string = 'KeyA';
export const KEY_CODE_UP_J2: string = 'KeyP';
export const KEY_CODE_DOWN_J2: string = 'Semicolon';


