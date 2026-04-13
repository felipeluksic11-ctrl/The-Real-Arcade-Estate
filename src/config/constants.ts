export const TILE_WIDTH = 132;
export const TILE_HEIGHT = 66;
export const TILE_DEPTH = 35;
export const TILE_HALF_W = TILE_WIDTH / 2;
export const TILE_HALF_H = TILE_HEIGHT / 2;

export const DEFAULT_MAP_COLS = 20;
export const DEFAULT_MAP_ROWS = 20;

export const TURNS_PER_GAME = 60;
export const MONTHS_PER_TURN = 1;

export const STARTING_CASH: Record<string, number> = {
  developer: 5_000_000,
  broker: 500_000,
  investor: 2_000_000,
};

export const MAX_ACTIONS_PER_TURN: Record<string, number> = {
  developer: 3,
  broker: 5,
  investor: 4,
};

export const GAME_PHASES = [
  "boot",
  "preload",
  "main_menu",
  "role_selection",
  "mode_selection",
  "gameplay",
  "game_over",
] as const;

export type GamePhase = (typeof GAME_PHASES)[number];

export const GAMEPLAY_SUBPHASES = [
  "planning",
  "action",
  "market_resolution",
  "events",
] as const;

export type GameplaySubphase = (typeof GAMEPLAY_SUBPHASES)[number];
