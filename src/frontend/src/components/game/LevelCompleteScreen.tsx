import { AnimatePresence, motion } from "motion/react";

interface LevelCompleteScreenProps {
  open: boolean;
  level: number;
  score: number;
  stars: number;
  coinsEarned: number;
  onContinue: () => void;
  onReplay: () => void;
  onMenu: () => void;
}

export function LevelCompleteScreen({
  open,
  level,
  score,
  stars,
  coinsEarned,
  onContinue,
  onReplay,
  onMenu,
}: LevelCompleteScreenProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="absolute inset-0 z-40 flex items-end justify-center pb-8"
          style={{
            background: "oklch(0 0 0 / 0.7)",
            backdropFilter: "blur(10px)",
          }}
        >
          {/* Full-bleed radial gold burst — signature theatrical element */}
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% 42%, oklch(0.82 0.19 80 / 0.22) 0%, oklch(0.7 0.15 80 / 0.08) 45%, transparent 70%)",
            }}
          />
          {/* Secondary ring — depth */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 0.6, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 50% 40% at 50% 38%, oklch(0.75 0.22 195 / 0.12) 0%, transparent 60%)",
            }}
          />

          {/* Card */}
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{
              type: "spring",
              damping: 22,
              stiffness: 300,
              delay: 0.08,
            }}
            className="relative w-full max-w-sm mx-4 rounded-3xl overflow-hidden flex flex-col items-center"
            style={{
              background:
                "linear-gradient(160deg, oklch(0.14 0.04 195 / 0.98) 0%, oklch(0.1 0.025 220 / 0.99) 100%)",
              border: "1px solid oklch(0.75 0.22 195 / 0.28)",
              boxShadow:
                "0 0 0 1px oklch(0.75 0.22 195 / 0.08), 0 32px 80px oklch(0 0 0 / 0.6), 0 0 60px oklch(0.82 0.19 80 / 0.12)",
            }}
          >
            {/* Top accent stripe */}
            <div
              className="w-full h-0.5"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, oklch(0.82 0.19 80 / 0.6) 30%, oklch(0.75 0.22 195 / 0.6) 70%, transparent 100%)",
              }}
            />

            <div className="w-full px-6 pt-5 pb-6 flex flex-col items-center gap-5">
              {/* Title block — staggered */}
              <div className="flex flex-col items-center gap-1">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 340,
                    damping: 18,
                    delay: 0.2,
                  }}
                  className="text-5xl leading-none mb-1"
                  style={{
                    filter: "drop-shadow(0 0 12px oklch(0.82 0.19 80 / 0.6))",
                  }}
                >
                  🏆
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28 }}
                  className="text-[11px] font-ui uppercase tracking-[0.22em]"
                  style={{ color: "oklch(0.75 0.22 195 / 0.8)" }}
                >
                  Level {level}
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.33 }}
                  className="text-[38px] font-display font-black leading-none"
                  style={{
                    color: "oklch(0.97 0.02 250)",
                    textShadow:
                      "0 0 30px oklch(0.75 0.22 195 / 0.45), 0 2px 0 oklch(0 0 0 / 0.4)",
                    letterSpacing: "-1.5px",
                  }}
                >
                  COMPLETE
                </motion.h2>
              </div>

              {/* Stars — each pops in */}
              <motion.div
                className="flex items-end gap-1"
                initial="hidden"
                animate="visible"
                variants={{
                  visible: {
                    transition: { staggerChildren: 0.12, delayChildren: 0.45 },
                  },
                }}
              >
                {[1, 2, 3].map((i) => {
                  const active = i <= stars;
                  const isMid = i === 2;
                  return (
                    <motion.div
                      key={i}
                      variants={{
                        hidden: { scale: 0, rotate: -25, opacity: 0 },
                        visible: {
                          scale: active ? (isMid ? 1.22 : 1.0) : 0.7,
                          rotate: 0,
                          opacity: 1,
                        },
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 16,
                      }}
                      className="leading-none"
                      style={{
                        fontSize: isMid ? "46px" : "36px",
                        filter: active
                          ? `drop-shadow(0 0 ${isMid ? "14px" : "8px"} oklch(0.88 0.18 80 / 0.8))`
                          : "grayscale(1) opacity(0.25)",
                        marginBottom: isMid ? "4px" : "0",
                      }}
                    >
                      ⭐
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Score + Coins row */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="w-full grid grid-cols-2 gap-2.5"
              >
                <div
                  className="rounded-2xl p-3 text-center"
                  style={{
                    background: "oklch(0.75 0.22 195 / 0.08)",
                    border: "1px solid oklch(0.75 0.22 195 / 0.22)",
                  }}
                >
                  <p
                    className="text-[9px] font-ui uppercase tracking-widest mb-0.5"
                    style={{ color: "oklch(0.55 0.05 260)" }}
                  >
                    Score
                  </p>
                  <p
                    className="text-[22px] font-display font-black leading-tight tabular-nums"
                    style={{
                      color: "oklch(0.9 0.18 195)",
                      textShadow: "0 0 12px oklch(0.75 0.22 195 / 0.4)",
                    }}
                  >
                    {score.toLocaleString()}
                  </p>
                </div>
                <div
                  className="rounded-2xl p-3 text-center"
                  style={{
                    background: "oklch(0.82 0.19 80 / 0.08)",
                    border: "1px solid oklch(0.82 0.19 80 / 0.22)",
                  }}
                >
                  <p
                    className="text-[9px] font-ui uppercase tracking-widest mb-0.5"
                    style={{ color: "oklch(0.55 0.05 260)" }}
                  >
                    Earned
                  </p>
                  <p
                    className="text-[22px] font-display font-black leading-tight"
                    style={{
                      color: "oklch(0.92 0.18 80)",
                      textShadow: "0 0 12px oklch(0.82 0.19 80 / 0.4)",
                    }}
                  >
                    +{coinsEarned}🪙
                  </p>
                </div>
              </motion.div>

              {/* Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.82 }}
                className="w-full flex flex-col gap-2"
              >
                <button
                  type="button"
                  onClick={onContinue}
                  className="w-full py-3.5 rounded-xl font-display font-black text-[17px] transition-all active:scale-95 relative overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(120deg, oklch(0.75 0.22 195), oklch(0.68 0.24 210))",
                    color: "oklch(0.05 0.01 200)",
                    boxShadow:
                      "0 0 24px oklch(0.75 0.22 195 / 0.45), inset 0 1px 0 oklch(1 0 0 / 0.2)",
                    letterSpacing: "-0.3px",
                  }}
                >
                  CONTINUE →
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onReplay}
                    className="flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-all active:scale-95"
                    style={{
                      background: "oklch(0.18 0.03 270 / 0.8)",
                      border: "1px solid oklch(0.3 0.04 270 / 0.6)",
                      color: "oklch(0.75 0.06 250)",
                    }}
                  >
                    REPLAY
                  </button>
                  <button
                    type="button"
                    onClick={onMenu}
                    className="flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-all active:scale-95"
                    style={{
                      background: "oklch(0.15 0.02 270 / 0.6)",
                      border: "1px solid oklch(0.25 0.03 270 / 0.4)",
                      color: "oklch(0.5 0.04 260)",
                    }}
                  >
                    MENU
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
