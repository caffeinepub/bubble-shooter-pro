// Game constants - single source of truth

export const BUBBLE_RADIUS = 22;
export const BUBBLE_DIAMETER = BUBBLE_RADIUS * 2;
export const HEX_ROW_HEIGHT = BUBBLE_RADIUS * 1.73; // sqrt(3) * r
export const SHOOTER_SPEED = 600; // px/s
export const SHOTS_BEFORE_PUSH = 5; // shots before top row shifts down
export const MAX_TRAJECTORY_BOUNCES = 3;
export const COMBO_MULTIPLIER_INCREMENT = 0.5;
export const MAX_COMBO_MULTIPLIER = 5.0;
export const BASE_POP_SCORE = 10;
export const DROPPED_BUBBLE_SCORE = 50;
export const TARGET_BUBBLE_BONUS = 500;
export const BOMB_BUBBLE_SCORE = 20;
export const LIGHTNING_BUBBLE_SCORE = 15;

// Game area
export const GAME_WIDTH = 400;
export const GAME_HEIGHT = 700;
export const DANGER_ZONE_Y = GAME_HEIGHT - 120; // danger line Y

// Grid
export const MAX_COLS_ODD = 11;
export const MAX_COLS_EVEN = 10;
export const GRID_OFFSET_X = BUBBLE_RADIUS; // left padding

// Shooter
export const SHOOTER_Y_OFFSET = 80; // distance from bottom
export const MIN_SHOOT_ANGLE = 15; // degrees from horizontal
export const MAX_SHOOT_ANGLE = 165;

// Daily reward
export const DAILY_REWARD_MIN = 50;
export const DAILY_REWARD_MAX = 200;

// Colors for bubbles
export const BUBBLE_COLORS = [
  "#e74c3c", // red
  "#3498db", // blue
  "#2ecc71", // green
  "#f39c12", // yellow/orange
  "#9b59b6", // purple
  "#1abc9c", // teal
] as const;

export type BubbleColorIndex = 0 | 1 | 2 | 3 | 4 | 5;

export const BUBBLE_COLOR_NAMES: Record<number, string> = {
  0: "red",
  1: "blue",
  2: "green",
  3: "yellow",
  4: "purple",
  5: "teal",
};

export const LEVEL_THEMES = [
  "space",
  "forest",
  "ocean",
  "fire",
  "ice",
  "candy",
  "neon",
] as const;

export type LevelTheme = (typeof LEVEL_THEMES)[number];
