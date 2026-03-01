import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LeaderboardEntry {
    score: bigint;
    deviceId: string;
}
export interface LevelConfig {
    targetScores: Array<bigint>;
    specialBubbleFreq: bigint;
    rows: bigint;
    shotsLimit: bigint;
    colors: bigint;
}
export interface PlayerProgress {
    highScores: Array<bigint>;
    dailyRewardStreak: bigint;
    coins: bigint;
    totalScore: bigint;
    lastClaimedDay: bigint;
    unlockedThemes: Array<string>;
    currentLevel: bigint;
}
export interface backendInterface {
    claimDailyReward(deviceId: string): Promise<bigint>;
    getLevelConfig(level: bigint): Promise<LevelConfig | null>;
    getPlayerProgress(deviceId: string): Promise<PlayerProgress | null>;
    getTopScores(limit: bigint): Promise<Array<LeaderboardEntry>>;
    initialize(): Promise<void>;
    submitScore(deviceId: string, score: bigint): Promise<void>;
    unlockTheme(deviceId: string, theme: string): Promise<void>;
}
