import { getLevelTheme } from "@/game/background";
import { LEVEL_THEMES, type LevelTheme } from "@/game/constants";
import {
  type LocalProgress,
  THEME_COSTS,
  saveProgress,
  spendCoins,
  unlockTheme,
} from "@/game/storage";
import { Gift, Lock, Play, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface MainMenuProps {
  progress: LocalProgress;
  onProgressUpdate: (p: LocalProgress) => void;
  onPlay: (level: number) => void;
  onDailyReward: () => void;
  topScores: Array<{ score: bigint; deviceId: string }>;
}

type MenuTab = "home" | "levels" | "themes" | "scores";

const THEME_DISPLAY: Record<
  LevelTheme,
  { emoji: string; name: string; bg: string }
> = {
  space: {
    emoji: "🌌",
    name: "Space Galaxy",
    bg: "/assets/generated/bg-space-galaxy.dim_1920x1080.jpg",
  },
  forest: {
    emoji: "🌳",
    name: "Enchanted Forest",
    bg: "/assets/generated/bg-forest.dim_1920x1080.jpg",
  },
  ocean: {
    emoji: "🌊",
    name: "Deep Ocean",
    bg: "/assets/generated/bg-ocean.dim_1920x1080.jpg",
  },
  fire: {
    emoji: "🔥",
    name: "Fire & Lava",
    bg: "/assets/generated/bg-fire-lava.dim_1920x1080.jpg",
  },
  ice: {
    emoji: "❄️",
    name: "Ice & Snow",
    bg: "/assets/generated/bg-ice-snow.dim_1920x1080.jpg",
  },
  candy: {
    emoji: "🍬",
    name: "Candy Land",
    bg: "/assets/generated/bg-candy-land.dim_1920x1080.jpg",
  },
  neon: {
    emoji: "🎆",
    name: "Neon Arcade",
    bg: "/assets/generated/bg-neon-arcade.dim_1920x1080.jpg",
  },
};

const TAB_ICONS: Record<MenuTab, React.ReactNode> = {
  home: <Play className="w-4 h-4" />,
  levels: <span className="text-sm">⭐</span>,
  themes: <span className="text-sm">🎨</span>,
  scores: <Trophy className="w-4 h-4" />,
};

export function MainMenu({
  progress,
  onProgressUpdate,
  onPlay,
  onDailyReward,
  topScores,
}: MainMenuProps) {
  const [tab, setTab] = useState<MenuTab>("home");
  const [unlockMsg, setUnlockMsg] = useState("");

  const canClaimToday = (() => {
    const today = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return today > progress.lastClaimedDay;
  })();

  const handleUnlockTheme = (theme: LevelTheme) => {
    const cost = THEME_COSTS[theme] ?? 999;
    if (progress.unlockedThemes.includes(theme)) return;
    const updated = spendCoins(progress, cost);
    if (!updated) {
      setUnlockMsg("Not enough coins!");
      setTimeout(() => setUnlockMsg(""), 2500);
      return;
    }
    const final = unlockTheme(updated, theme);
    saveProgress(final);
    onProgressUpdate(final);
    setUnlockMsg(`${THEME_DISPLAY[theme].name} unlocked! 🎉`);
    setTimeout(() => setUnlockMsg(""), 2500);
  };

  const bestScore = Math.max(0, ...Object.values(progress.highScores));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative w-full h-full flex flex-col overflow-hidden"
    >
      {/* ── HERO HEADER ── */}
      <div className="relative flex flex-col items-center pt-6 px-5 pb-0 flex-shrink-0">
        {/* Ambient glow halo behind logo */}
        <div
          className="absolute top-2 left-1/2 -translate-x-1/2 w-72 h-32 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, oklch(0.75 0.22 195 / 0.18) 0%, transparent 70%)",
            filter: "blur(16px)",
          }}
        />

        <motion.img
          src="/assets/generated/game-logo.dim_800x300.png"
          alt="Bubble Shooter Pro"
          className="relative w-full max-w-[280px] h-auto drop-shadow-2xl"
          initial={{ y: -24, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{
            type: "spring",
            delay: 0.05,
            stiffness: 220,
            damping: 20,
          }}
        />

        {/* Compact stats ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="flex items-center gap-0 mt-1 rounded-2xl overflow-hidden"
          style={{
            background: "oklch(0.12 0.022 270 / 0.92)",
            border: "1px solid oklch(0.75 0.22 195 / 0.18)",
            backdropFilter: "blur(16px)",
          }}
        >
          <StatPill
            label="LV"
            value={String(progress.currentLevel)}
            accent="cyan"
          />
          <div className="w-px h-8 bg-white/8" />
          <StatPill
            label="COINS"
            value={progress.coins.toLocaleString()}
            accent="gold"
          />
          <div className="w-px h-8 bg-white/8" />
          <StatPill
            label="BEST"
            value={bestScore > 0 ? `${(bestScore / 1000).toFixed(1)}k` : "—"}
            accent="none"
          />
        </motion.div>
      </div>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-2 min-h-0">
        <AnimatePresence mode="wait">
          {tab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-3"
            >
              {/* ── BIG PLAY BUTTON ── */}
              <motion.button
                type="button"
                onClick={() => onPlay(progress.currentLevel)}
                className="relative w-full rounded-2xl overflow-hidden flex items-center justify-between px-6"
                style={{
                  height: "88px",
                  background:
                    "linear-gradient(120deg, oklch(0.22 0.05 220) 0%, oklch(0.16 0.04 250) 100%)",
                  border: "1px solid oklch(0.75 0.22 195 / 0.35)",
                  boxShadow:
                    "0 0 0 1px oklch(0.75 0.22 195 / 0.12), 0 8px 32px oklch(0.75 0.22 195 / 0.22), inset 0 1px 0 oklch(1 0 0 / 0.08)",
                }}
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.975 }}
              >
                {/* Shimmer sweep */}
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(105deg, transparent 30%, oklch(1 0 0 / 0.06) 50%, transparent 70%)",
                    backgroundSize: "200% 100%",
                  }}
                  animate={{ backgroundPosition: ["200% 0", "-100% 0"] }}
                  transition={{
                    duration: 2.8,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "linear",
                  }}
                />

                {/* Left: label */}
                <div className="relative flex flex-col items-start gap-0.5">
                  <span
                    className="text-[11px] font-ui uppercase tracking-[0.18em]"
                    style={{ color: "oklch(0.75 0.22 195 / 0.8)" }}
                  >
                    Level {progress.currentLevel}
                  </span>
                  <span
                    className="text-[34px] font-display font-black leading-none"
                    style={{
                      color: "oklch(0.97 0.02 250)",
                      textShadow: "0 0 24px oklch(0.75 0.22 195 / 0.5)",
                      letterSpacing: "-1px",
                    }}
                  >
                    PLAY
                  </span>
                </div>

                {/* Right: play icon circle */}
                <div
                  className="relative w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.75 0.22 195), oklch(0.62 0.26 220))",
                    boxShadow: "0 0 20px oklch(0.75 0.22 195 / 0.55)",
                  }}
                >
                  <Play
                    className="w-6 h-6"
                    style={{ color: "oklch(0.05 0.01 200)", marginLeft: "2px" }}
                    strokeWidth={3}
                  />
                </div>
              </motion.button>

              {/* ── DAILY REWARD ── */}
              <button
                type="button"
                onClick={onDailyReward}
                className="w-full rounded-xl flex items-center gap-3 px-4 py-3 transition-all active:scale-[0.98] relative overflow-hidden"
                style={{
                  background: canClaimToday
                    ? "linear-gradient(120deg, oklch(0.19 0.06 80) 0%, oklch(0.14 0.04 70) 100%)"
                    : "oklch(0.13 0.022 270 / 0.7)",
                  border: `1px solid ${canClaimToday ? "oklch(0.82 0.19 80 / 0.45)" : "oklch(0.82 0.19 80 / 0.15)"}`,
                  boxShadow: canClaimToday
                    ? "0 0 18px oklch(0.82 0.19 80 / 0.2)"
                    : "none",
                }}
              >
                <span className="text-2xl leading-none">
                  {canClaimToday ? "🎁" : "🎀"}
                </span>
                <div className="flex-1 text-left">
                  <p
                    className="text-sm font-display font-bold leading-tight"
                    style={{
                      color: canClaimToday
                        ? "oklch(0.88 0.18 80)"
                        : "oklch(0.65 0.08 80)",
                    }}
                  >
                    Daily Reward
                  </p>
                  <p
                    className="text-[10px] font-ui"
                    style={{ color: "oklch(0.55 0.05 260)" }}
                  >
                    {canClaimToday
                      ? "Tap to claim your reward →"
                      : `Streak: ${progress.dailyRewardStreak} days 🔥`}
                  </p>
                </div>
                {canClaimToday && (
                  <span
                    className="px-2 py-1 rounded-lg text-[9px] font-display font-black uppercase tracking-wide flex-shrink-0"
                    style={{
                      background: "oklch(0.82 0.19 80)",
                      color: "oklch(0.1 0.02 80)",
                    }}
                  >
                    CLAIM
                  </span>
                )}
              </button>

              {/* ── QUICK STATS GRID ── */}
              <div className="grid grid-cols-2 gap-2">
                <MiniStat
                  emoji="🎯"
                  label="Total Score"
                  value={
                    progress.totalScore > 0
                      ? `${(progress.totalScore / 1000).toFixed(1)}k`
                      : "0"
                  }
                />
                <MiniStat
                  emoji="🔥"
                  label="Day Streak"
                  value={`${progress.dailyRewardStreak}`}
                />
                <MiniStat
                  emoji="🎨"
                  label="Themes"
                  value={`${progress.unlockedThemes.length} / 7`}
                />
                <MiniStat
                  emoji="✅"
                  label="Levels Done"
                  value={`${Math.max(0, progress.currentLevel - 1)}`}
                />
              </div>
            </motion.div>
          )}

          {tab === "levels" && (
            <motion.div
              key="levels"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <p
                className="text-[10px] font-ui text-center mb-3 uppercase tracking-widest"
                style={{ color: "oklch(0.55 0.05 260)" }}
              >
                Select Level
              </p>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 24 }, (_, i) => i + 1).map((lvl) => {
                  const isUnlocked = lvl <= progress.currentLevel;
                  const isCompleted = lvl < progress.currentLevel;
                  const isCurrent = lvl === progress.currentLevel;
                  const hs = progress.highScores[lvl] ?? 0;
                  const theme = getLevelTheme(lvl);
                  const themeInfo = THEME_DISPLAY[theme];

                  return (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => isUnlocked && onPlay(lvl)}
                      disabled={!isUnlocked}
                      className="rounded-xl aspect-square flex flex-col items-center justify-center gap-0.5 transition-all active:scale-90 relative overflow-hidden"
                      style={{
                        background: isCurrent
                          ? "oklch(0.22 0.06 195 / 0.9)"
                          : isCompleted
                            ? "oklch(0.18 0.04 80 / 0.5)"
                            : isUnlocked
                              ? "oklch(0.15 0.02 270 / 0.7)"
                              : "oklch(0.1 0.01 270 / 0.4)",
                        border: isCurrent
                          ? "1px solid oklch(0.75 0.22 195 / 0.6)"
                          : isCompleted
                            ? "1px solid oklch(0.82 0.19 80 / 0.3)"
                            : isUnlocked
                              ? "1px solid oklch(0.35 0.04 270 / 0.5)"
                              : "1px solid oklch(0.2 0.02 270 / 0.3)",
                        opacity: isUnlocked ? 1 : 0.4,
                        boxShadow: isCurrent
                          ? "0 0 12px oklch(0.75 0.22 195 / 0.3)"
                          : "none",
                      }}
                    >
                      {isUnlocked ? (
                        <>
                          <span className="text-base leading-none">
                            {themeInfo.emoji}
                          </span>
                          <span
                            className="text-xs font-display font-bold leading-none"
                            style={{
                              color: isCurrent
                                ? "oklch(0.85 0.18 195)"
                                : isCompleted
                                  ? "oklch(0.82 0.16 80)"
                                  : "oklch(0.85 0.02 250)",
                            }}
                          >
                            {lvl}
                          </span>
                          {isCompleted && hs > 0 && (
                            <span
                              className="text-[8px] leading-none"
                              style={{ color: "oklch(0.65 0.12 80)" }}
                            >
                              {(hs / 1000).toFixed(0)}k
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <Lock
                            className="w-3 h-3"
                            style={{ color: "oklch(0.4 0.02 270)" }}
                          />
                          <span
                            className="text-[9px] font-display font-bold"
                            style={{ color: "oklch(0.38 0.03 270)" }}
                          >
                            {lvl}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {tab === "themes" && (
            <motion.div
              key="themes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-2"
            >
              {unlockMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-sm font-ui py-2 rounded-xl"
                  style={{
                    background: "oklch(0.82 0.19 80 / 0.1)",
                    color: "oklch(0.88 0.18 80)",
                  }}
                >
                  {unlockMsg}
                </motion.div>
              )}
              {LEVEL_THEMES.map((theme) => {
                const info = THEME_DISPLAY[theme];
                const cost = THEME_COSTS[theme] ?? 0;
                const isUnlocked = progress.unlockedThemes.includes(theme);
                const canAfford = progress.coins >= cost;

                return (
                  <div
                    key={theme}
                    className="rounded-xl overflow-hidden relative flex items-center gap-3 p-2.5"
                    style={{
                      background: isUnlocked
                        ? "oklch(0.16 0.03 270 / 0.8)"
                        : "oklch(0.12 0.02 270 / 0.6)",
                      border: isUnlocked
                        ? "1px solid oklch(0.5 0.08 195 / 0.3)"
                        : "1px solid oklch(0.25 0.03 270 / 0.5)",
                    }}
                  >
                    {/* Thumbnail */}
                    <div className="w-12 h-12 rounded-lg flex-shrink-0 overflow-hidden relative">
                      <img
                        src={info.bg}
                        alt={info.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-xl bg-black/20">
                        {info.emoji}
                      </div>
                    </div>
                    {/* Name + status */}
                    <div className="flex-1 min-w-0">
                      <p
                        className="font-display font-bold text-sm leading-tight"
                        style={{ color: "oklch(0.92 0.02 250)" }}
                      >
                        {info.name}
                      </p>
                      <p
                        className="text-[10px] font-ui mt-0.5"
                        style={{
                          color: isUnlocked
                            ? "oklch(0.7 0.16 145)"
                            : "oklch(0.55 0.05 260)",
                        }}
                      >
                        {isUnlocked ? "✓ Unlocked" : `${cost} 🪙 to unlock`}
                      </p>
                    </div>
                    {!isUnlocked && (
                      <button
                        type="button"
                        onClick={() => handleUnlockTheme(theme)}
                        disabled={!canAfford}
                        className="px-3 py-2 rounded-lg font-display font-bold text-[11px] transition-all active:scale-90 flex-shrink-0"
                        style={{
                          background: canAfford
                            ? "oklch(0.82 0.19 80 / 0.18)"
                            : "oklch(0.2 0.02 270 / 0.5)",
                          border: canAfford
                            ? "1px solid oklch(0.82 0.19 80 / 0.45)"
                            : "1px solid oklch(0.28 0.03 270 / 0.5)",
                          color: canAfford
                            ? "oklch(0.88 0.18 80)"
                            : "oklch(0.4 0.02 270)",
                        }}
                      >
                        {canAfford ? "UNLOCK" : "🔒"}
                      </button>
                    )}
                  </div>
                );
              })}
            </motion.div>
          )}

          {tab === "scores" && (
            <motion.div
              key="scores"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-2"
            >
              <p
                className="text-[10px] font-ui text-center mb-1 uppercase tracking-widest"
                style={{ color: "oklch(0.55 0.05 260)" }}
              >
                Global Top 10
              </p>

              {topScores.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <span className="text-5xl">🏆</span>
                  <p
                    className="text-sm font-ui"
                    style={{ color: "oklch(0.5 0.04 260)" }}
                  >
                    No scores yet — be the first!
                  </p>
                </div>
              ) : (
                topScores.map((entry, idx) => {
                  const isMe = entry.deviceId === progress.deviceId;
                  const medal =
                    idx === 0
                      ? "🥇"
                      : idx === 1
                        ? "🥈"
                        : idx === 2
                          ? "🥉"
                          : null;
                  return (
                    <div
                      key={entry.deviceId}
                      className="rounded-xl px-3 py-2.5 flex items-center gap-3"
                      style={{
                        background: isMe
                          ? "oklch(0.22 0.06 195 / 0.3)"
                          : idx < 3
                            ? "oklch(0.16 0.04 80 / 0.25)"
                            : "oklch(0.12 0.02 270 / 0.5)",
                        border: isMe
                          ? "1px solid oklch(0.75 0.22 195 / 0.4)"
                          : idx < 3
                            ? "1px solid oklch(0.82 0.19 80 / 0.2)"
                            : "1px solid oklch(0.22 0.03 270 / 0.4)",
                      }}
                    >
                      <span
                        className="w-7 text-center text-base font-display font-bold flex-shrink-0"
                        style={{ color: "oklch(0.55 0.05 260)" }}
                      >
                        {medal ?? `#${idx + 1}`}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-sm font-display font-bold leading-tight"
                          style={{
                            color: isMe
                              ? "oklch(0.82 0.2 195)"
                              : "oklch(0.88 0.02 250)",
                          }}
                        >
                          {isMe ? "YOU" : `Player ${idx + 1}`}
                        </p>
                      </div>
                      <p
                        className="text-sm font-display font-bold flex-shrink-0"
                        style={{
                          color:
                            idx === 0
                              ? "oklch(0.88 0.18 80)"
                              : "oklch(0.75 0.05 250)",
                        }}
                      >
                        {Number(entry.score).toLocaleString()}
                      </p>
                    </div>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── BOTTOM NAV BAR ── */}
      <div
        className="flex-shrink-0 px-4 pb-4 pt-2"
        style={{
          background:
            "linear-gradient(to top, oklch(0.06 0.012 280 / 0.95) 0%, transparent 100%)",
        }}
      >
        {/* Tab row */}
        <div
          className="flex rounded-2xl p-1 gap-1"
          style={{
            background: "oklch(0.11 0.02 270 / 0.9)",
            border: "1px solid oklch(0.25 0.04 270 / 0.5)",
            backdropFilter: "blur(12px)",
          }}
        >
          {(["home", "levels", "themes", "scores"] as MenuTab[]).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition-all active:scale-95"
              style={{
                background:
                  tab === t ? "oklch(0.75 0.22 195 / 0.18)" : "transparent",
                border:
                  tab === t
                    ? "1px solid oklch(0.75 0.22 195 / 0.3)"
                    : "1px solid transparent",
              }}
            >
              <span
                style={{
                  color:
                    tab === t ? "oklch(0.82 0.2 195)" : "oklch(0.48 0.04 260)",
                }}
              >
                {TAB_ICONS[t]}
              </span>
              <span
                className="text-[9px] font-ui uppercase tracking-wide leading-none"
                style={{
                  color:
                    tab === t ? "oklch(0.75 0.18 195)" : "oklch(0.42 0.04 260)",
                }}
              >
                {t}
              </span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <p
          className="text-center text-[9px] font-ui mt-2"
          style={{ color: "oklch(0.35 0.03 270)" }}
        >
          © {new Date().getFullYear()} Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "oklch(0.55 0.08 195)" }}
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </motion.div>
  );
}

/* ── Sub-components ── */

function StatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: "cyan" | "gold" | "none";
}) {
  const valueColor =
    accent === "cyan"
      ? "oklch(0.82 0.2 195)"
      : accent === "gold"
        ? "oklch(0.88 0.18 80)"
        : "oklch(0.88 0.02 250)";

  return (
    <div className="flex flex-col items-center px-4 py-2 gap-0">
      <span
        className="text-[9px] font-ui uppercase tracking-widest"
        style={{ color: "oklch(0.48 0.04 260)" }}
      >
        {label}
      </span>
      <span
        className="text-[15px] font-display font-black leading-tight"
        style={{ color: valueColor }}
      >
        {value}
      </span>
    </div>
  );
}

function MiniStat({
  emoji,
  label,
  value,
}: {
  emoji: string;
  label: string;
  value: string;
}) {
  return (
    <div
      className="rounded-xl p-3 flex items-center gap-2.5"
      style={{
        background: "oklch(0.13 0.022 270 / 0.7)",
        border: "1px solid oklch(0.22 0.03 270 / 0.5)",
      }}
    >
      <span className="text-xl leading-none flex-shrink-0">{emoji}</span>
      <div className="min-w-0">
        <p
          className="text-sm font-display font-bold leading-tight truncate"
          style={{ color: "oklch(0.9 0.02 250)" }}
        >
          {value}
        </p>
        <p
          className="text-[9px] font-ui uppercase tracking-wide leading-tight"
          style={{ color: "oklch(0.48 0.04 260)" }}
        >
          {label}
        </p>
      </div>
    </div>
  );
}
