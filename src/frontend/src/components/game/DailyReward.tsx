import { playDailyReward } from "@/game/audio";
import { resumeAudioContext } from "@/game/audio";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface DailyRewardProps {
  open: boolean;
  streak: number;
  onClaim: () => void;
  onClose: () => void;
  coinsEarned?: number;
}

export function DailyReward({
  open,
  streak,
  onClaim,
  onClose,
  coinsEarned,
}: DailyRewardProps) {
  const [claimed, setClaimed] = useState(false);
  const [_displayCoins, setDisplayCoins] = useState<number | null>(null);

  const handleClaim = () => {
    resumeAudioContext();
    playDailyReward();
    setClaimed(true);
    onClaim();
  };

  const handleClose = () => {
    setClaimed(false);
    setDisplayCoins(null);
    onClose();
  };

  const streakDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const displayStreak = Math.min(streak, 7);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(10px)",
          }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="rounded-3xl p-6 w-80 flex flex-col items-center gap-5"
            style={{
              background:
                "linear-gradient(145deg, rgba(30,20,5,0.97), rgba(20,10,0,0.99))",
              border: "1px solid rgba(255,200,0,0.35)",
              boxShadow: "0 0 60px rgba(255,180,0,0.2)",
            }}
          >
            {/* Icon */}
            <motion.div
              animate={
                claimed ? { scale: [1, 1.3, 1], rotate: [0, 15, -15, 0] } : {}
              }
              transition={{ duration: 0.6 }}
              className="text-5xl"
            >
              {claimed ? "🎉" : "🎁"}
            </motion.div>

            <div className="text-center">
              <h2
                className="text-2xl font-display font-bold"
                style={{
                  color: "oklch(0.82 0.19 80)",
                  textShadow: "0 0 15px oklch(0.82 0.19 80 / 0.4)",
                }}
              >
                DAILY REWARD
              </h2>
              <p className="text-xs font-ui text-muted-foreground mt-1">
                {streak > 0
                  ? `🔥 ${streak}-day streak!`
                  : "Come back every day!"}
              </p>
            </div>

            {/* Streak calendar */}
            <div className="w-full">
              <p className="text-[10px] font-ui text-muted-foreground uppercase tracking-wider text-center mb-2">
                Login Streak
              </p>
              <div className="flex justify-between gap-1">
                {streakDays.map((day, i) => (
                  <div key={day} className="flex flex-col items-center gap-1">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-base transition-all"
                      style={{
                        background:
                          i < displayStreak
                            ? "rgba(255,200,0,0.25)"
                            : i === displayStreak
                              ? "rgba(255,200,0,0.1)"
                              : "rgba(255,255,255,0.05)",
                        border:
                          i < displayStreak
                            ? "1px solid rgba(255,200,0,0.5)"
                            : i === displayStreak
                              ? "1px solid rgba(255,200,0,0.3)"
                              : "1px solid rgba(255,255,255,0.1)",
                        boxShadow:
                          i < displayStreak
                            ? "0 0 8px rgba(255,200,0,0.3)"
                            : "none",
                      }}
                    >
                      {i < displayStreak
                        ? "✨"
                        : i === displayStreak
                          ? "📅"
                          : "·"}
                    </div>
                    <span className="text-[8px] font-ui text-muted-foreground">
                      {day}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coin display */}
            {claimed && coinsEarned ? (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="rounded-2xl px-8 py-4 text-center"
                style={{
                  background: "rgba(255,200,0,0.15)",
                  border: "1px solid rgba(255,200,0,0.3)",
                }}
              >
                <p className="text-sm font-ui text-muted-foreground">
                  You earned
                </p>
                <p
                  className="text-4xl font-display font-bold"
                  style={{
                    color: "oklch(0.82 0.19 80)",
                    textShadow: "0 0 20px oklch(0.82 0.19 80 / 0.5)",
                  }}
                >
                  +{coinsEarned} 🪙
                </p>
              </motion.div>
            ) : (
              <div
                className="rounded-2xl px-8 py-3 text-center"
                style={{
                  background: "rgba(255,200,0,0.1)",
                  border: "1px solid rgba(255,200,0,0.2)",
                }}
              >
                <p className="text-xs font-ui text-muted-foreground">
                  Today's reward
                </p>
                <p
                  className="text-2xl font-display font-bold"
                  style={{ color: "oklch(0.82 0.19 80)" }}
                >
                  50-200 🪙
                </p>
                {streak > 0 && (
                  <p className="text-[10px] text-yellow-400 mt-1">
                    +{streak * 10} streak bonus!
                  </p>
                )}
              </div>
            )}

            {/* Button */}
            <div className="w-full">
              {!claimed ? (
                <button
                  type="button"
                  onClick={handleClaim}
                  className="w-full py-3 rounded-xl font-display font-bold text-base transition-all active:scale-95 claim-pulse"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.82 0.19 80), oklch(0.7 0.22 60))",
                    color: "oklch(0.1 0.01 80)",
                    boxShadow: "0 0 25px oklch(0.82 0.19 80 / 0.5)",
                  }}
                >
                  CLAIM REWARD 🎁
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-3 rounded-xl font-display font-bold text-base glass transition-all active:scale-95 text-foreground"
                >
                  AWESOME! Let's Play →
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
