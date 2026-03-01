import { LEVEL_THEMES, type LevelTheme } from "./constants";

export interface LevelConfig {
  level: number;
  theme: LevelTheme;
  numColors: number;
  numRows: number;
  shotsLimit: number;
  specialFreq: number; // 0-100
  targetScores: [number, number, number]; // 1-star, 2-star, 3-star
  pushAfterShots: number; // push rows after this many shots
}

export function getDefaultLevelConfig(level: number): LevelConfig {
  const theme = LEVEL_THEMES[(level - 1) % LEVEL_THEMES.length];
  const difficulty = Math.min(level, 20);

  return {
    level,
    theme,
    numColors: Math.min(3 + Math.floor(difficulty / 4), 6),
    numRows: Math.min(4 + Math.floor(difficulty / 2), 10),
    shotsLimit: Math.max(30 - Math.floor(difficulty / 2), 15),
    specialFreq: Math.min(difficulty * 3, 40),
    targetScores: [500 * difficulty, 1000 * difficulty, 2000 * difficulty],
    pushAfterShots: Math.max(8 - Math.floor(difficulty / 4), 4),
  };
}

export function fromBackendConfig(
  level: number,
  config: {
    targetScores: bigint[];
    specialBubbleFreq: bigint;
    rows: bigint;
    shotsLimit: bigint;
    colors: bigint;
  },
): LevelConfig {
  const theme = LEVEL_THEMES[(level - 1) % LEVEL_THEMES.length];
  return {
    level,
    theme,
    numColors: Number(config.colors),
    numRows: Number(config.rows),
    shotsLimit: Number(config.shotsLimit),
    specialFreq: Number(config.specialBubbleFreq),
    targetScores: [
      Number(config.targetScores[0] ?? 500),
      Number(config.targetScores[1] ?? 1000),
      Number(config.targetScores[2] ?? 2000),
    ],
    pushAfterShots: 5,
  };
}

export function calculateStars(score: number, config: LevelConfig): number {
  if (score >= config.targetScores[2]) return 3;
  if (score >= config.targetScores[1]) return 2;
  if (score >= config.targetScores[0]) return 1;
  return 0;
}

export function calculateCoinsEarned(stars: number, level: number): number {
  const base = [10, 25, 50];
  return (base[stars - 1] ?? 0) + level * 5;
}
