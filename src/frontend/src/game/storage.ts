// Local storage helpers for game progress

export interface LocalProgress {
  deviceId: string;
  currentLevel: number;
  highScores: Record<number, number>;
  coins: number;
  totalScore: number;
  lastClaimedDay: number;
  dailyRewardStreak: number;
  unlockedThemes: string[];
  settings: GameSettings;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  animatedBg: boolean;
}

const STORAGE_KEY = "bubble_shooter_pro_progress";

export function generateDeviceId(): string {
  return `device_${Math.random().toString(36).slice(2, 11)}${Date.now().toString(36)}`;
}

export function loadProgress(): LocalProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalProgress;
    }
  } catch {
    // ignore
  }

  // Default progress
  const defaultProgress: LocalProgress = {
    deviceId: generateDeviceId(),
    currentLevel: 1,
    highScores: {},
    coins: 100, // starter coins
    totalScore: 0,
    lastClaimedDay: 0,
    dailyRewardStreak: 0,
    unlockedThemes: ["space"],
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      animatedBg: true,
    },
  };

  saveProgress(defaultProgress);
  return defaultProgress;
}

export function saveProgress(progress: LocalProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export function updateHighScore(
  progress: LocalProgress,
  level: number,
  score: number,
): LocalProgress {
  const existing = progress.highScores[level] ?? 0;
  if (score > existing) {
    return {
      ...progress,
      highScores: { ...progress.highScores, [level]: score },
      totalScore: progress.totalScore + (score - existing),
    };
  }
  return progress;
}

export function addCoins(
  progress: LocalProgress,
  amount: number,
): LocalProgress {
  return { ...progress, coins: progress.coins + amount };
}

export function spendCoins(
  progress: LocalProgress,
  amount: number,
): LocalProgress | null {
  if (progress.coins < amount) return null;
  return { ...progress, coins: progress.coins - amount };
}

export function unlockTheme(
  progress: LocalProgress,
  theme: string,
): LocalProgress {
  if (progress.unlockedThemes.includes(theme)) return progress;
  return { ...progress, unlockedThemes: [...progress.unlockedThemes, theme] };
}

export function checkDailyReward(progress: LocalProgress): {
  canClaim: boolean;
  daysSince: number;
} {
  const today = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const daysSince = today - progress.lastClaimedDay;
  return {
    canClaim: daysSince >= 1,
    daysSince,
  };
}

export function claimDailyReward(progress: LocalProgress): {
  progress: LocalProgress;
  coinsEarned: number;
} {
  const today = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const { daysSince } = checkDailyReward(progress);

  // Streak continues if claimed within 2 days, resets otherwise
  const newStreak = daysSince <= 2 ? progress.dailyRewardStreak + 1 : 1;
  const baseReward = 50 + Math.floor(Math.random() * 150);
  const streakBonus = Math.min(newStreak * 10, 100);
  const coinsEarned = baseReward + streakBonus;

  const updated: LocalProgress = {
    ...progress,
    coins: progress.coins + coinsEarned,
    lastClaimedDay: today,
    dailyRewardStreak: newStreak,
  };

  return { progress: updated, coinsEarned };
}

export const THEME_COSTS: Record<string, number> = {
  space: 0,
  forest: 200,
  ocean: 250,
  fire: 300,
  ice: 350,
  candy: 400,
  neon: 500,
};
