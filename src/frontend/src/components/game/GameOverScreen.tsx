import { Home, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface GameOverScreenProps {
  open: boolean;
  score: number;
  highScore: number;
  level: number;
  onReplay: () => void;
  onMenu: () => void;
}

export function GameOverScreen({
  open,
  score,
  highScore,
  level,
  onReplay,
  onMenu,
}: GameOverScreenProps) {
  const isNewBest = score >= highScore && score > 0;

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
            background: "oklch(0 0 0 / 0.78)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Full-bleed red radial pulse — game-over theatrical signature */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 0.8, 0.55] }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 65% 50% at 50% 40%, oklch(0.65 0.25 25 / 0.28) 0%, oklch(0.5 0.2 20 / 0.1) 45%, transparent 70%)",
            }}
          />
          {/* Vignette corner bleed */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 50%, oklch(0.65 0.25 25 / 0.08) 100%)",
            }}
          />

          {/* Card — slides up from bottom */}
          <motion.div
            initial={{ y: 70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{
              type: "spring",
              damping: 22,
              stiffness: 290,
              delay: 0.08,
            }}
            className="relative w-full max-w-sm mx-4 rounded-3xl overflow-hidden flex flex-col items-center"
            style={{
              background:
                "linear-gradient(160deg, oklch(0.13 0.04 20 / 0.98) 0%, oklch(0.09 0.025 15 / 0.99) 100%)",
              border: "1px solid oklch(0.65 0.25 25 / 0.28)",
              boxShadow:
                "0 0 0 1px oklch(0.65 0.25 25 / 0.08), 0 32px 80px oklch(0 0 0 / 0.65), 0 0 50px oklch(0.65 0.25 25 / 0.1)",
            }}
          >
            {/* Top accent stripe — red */}
            <div
              className="w-full h-0.5"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, oklch(0.65 0.25 25 / 0.7) 40%, oklch(0.72 0.22 25 / 0.5) 70%, transparent 100%)",
              }}
            />

            <div className="w-full px-6 pt-5 pb-6 flex flex-col items-center gap-5">
              {/* Title block */}
              <div className="flex flex-col items-center gap-1.5">
                <motion.div
                  initial={{ scale: 0.4, opacity: 0, rotate: -15 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 350,
                    damping: 16,
                    delay: 0.18,
                  }}
                  className="text-5xl leading-none mb-1"
                  style={{
                    filter: "drop-shadow(0 0 10px oklch(0.65 0.25 25 / 0.5))",
                  }}
                >
                  💀
                </motion.div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.28 }}
                  className="text-[11px] font-ui uppercase tracking-[0.22em]"
                  style={{ color: "oklch(0.65 0.25 25 / 0.75)" }}
                >
                  Level {level}
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.33 }}
                  className="text-[40px] font-display font-black leading-none"
                  style={{
                    color: "oklch(0.97 0.02 250)",
                    textShadow:
                      "0 0 30px oklch(0.65 0.25 25 / 0.5), 0 2px 0 oklch(0 0 0 / 0.5)",
                    letterSpacing: "-2px",
                  }}
                >
                  GAME OVER
                </motion.h2>
              </div>

              {/* Score display */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="w-full flex flex-col gap-2"
              >
                <div
                  className="rounded-2xl p-4 text-center relative overflow-hidden"
                  style={{
                    background: "oklch(0.65 0.25 25 / 0.07)",
                    border: "1px solid oklch(0.65 0.25 25 / 0.22)",
                  }}
                >
                  <p
                    className="text-[9px] font-ui uppercase tracking-widest mb-1"
                    style={{ color: "oklch(0.55 0.05 260)" }}
                  >
                    Final Score
                  </p>
                  <p
                    className="text-[36px] font-display font-black leading-tight tabular-nums"
                    style={{
                      color: "oklch(0.97 0.02 250)",
                      textShadow: "0 0 20px oklch(0.65 0.25 25 / 0.35)",
                      letterSpacing: "-1px",
                    }}
                  >
                    {score.toLocaleString()}
                  </p>
                  <AnimatePresence>
                    {isNewBest && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          type: "spring",
                          delay: 0.7,
                          stiffness: 300,
                        }}
                        className="mt-1 inline-flex items-center gap-1 px-3 py-1 rounded-full"
                        style={{
                          background: "oklch(0.82 0.19 80 / 0.15)",
                          border: "1px solid oklch(0.82 0.19 80 / 0.4)",
                        }}
                      >
                        <span className="text-sm">🏆</span>
                        <span
                          className="text-[11px] font-display font-black uppercase"
                          style={{ color: "oklch(0.92 0.18 80)" }}
                        >
                          New Best!
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Best score row */}
                <div
                  className="rounded-xl px-4 py-2.5 flex items-center justify-between"
                  style={{
                    background: "oklch(0.12 0.02 270 / 0.6)",
                    border: "1px solid oklch(0.22 0.03 270 / 0.5)",
                  }}
                >
                  <span
                    className="text-[11px] font-ui"
                    style={{ color: "oklch(0.5 0.04 260)" }}
                  >
                    Best Score
                  </span>
                  <span
                    className="text-sm font-display font-bold tabular-nums"
                    style={{ color: "oklch(0.78 0.05 250)" }}
                  >
                    {Math.max(score, highScore).toLocaleString()}
                  </span>
                </div>
              </motion.div>

              {/* Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.68 }}
                className="w-full flex flex-col gap-2"
              >
                <button
                  type="button"
                  onClick={onReplay}
                  className="w-full py-3.5 rounded-xl font-display font-black text-[17px] transition-all active:scale-95 flex items-center justify-center gap-2 relative overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(120deg, oklch(0.65 0.25 25), oklch(0.55 0.22 18))",
                    color: "oklch(0.97 0.01 20)",
                    boxShadow:
                      "0 0 24px oklch(0.65 0.25 25 / 0.4), inset 0 1px 0 oklch(1 0 0 / 0.15)",
                    letterSpacing: "-0.3px",
                  }}
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={2.5} />
                  TRY AGAIN
                </button>
                <button
                  type="button"
                  onClick={onMenu}
                  className="w-full py-2.5 rounded-xl font-display font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2"
                  style={{
                    background: "oklch(0.15 0.02 270 / 0.7)",
                    border: "1px solid oklch(0.28 0.04 270 / 0.5)",
                    color: "oklch(0.58 0.05 260)",
                  }}
                >
                  <Home className="w-4 h-4" strokeWidth={2} />
                  MENU
                </button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
