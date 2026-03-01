import type { BubbleType } from "@/game/bubbles";
import { BUBBLE_COLORS, type BubbleColorIndex } from "@/game/constants";
import { AnimatePresence, motion } from "motion/react";

interface HUDProps {
  score: number;
  level: number;
  coins: number;
  shotsLeft: number;
  comboMultiplier: number;
  nextBubble: { colorIndex: BubbleColorIndex; type: BubbleType };
  highScore: number;
  onPause: () => void;
}

export function HUD({
  score,
  level,
  coins,
  shotsLeft,
  comboMultiplier,
  nextBubble,
  highScore,
  onPause,
}: HUDProps) {
  const nextColor = BUBBLE_COLORS[nextBubble.colorIndex] ?? BUBBLE_COLORS[0];
  const isNewBest = score > highScore && highScore > 0;

  return (
    <div className="absolute inset-x-0 top-0 z-10 pointer-events-none px-2 pt-2">
      {/* ── SINGLE UNIFIED TOP BAR ── */}
      <div
        className="pointer-events-auto flex items-center gap-1.5 rounded-2xl px-2 py-1.5"
        style={{
          background: "oklch(0.08 0.015 280 / 0.82)",
          border: "1px solid oklch(0.75 0.22 195 / 0.15)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          boxShadow: "0 2px 16px oklch(0 0 0 / 0.35)",
        }}
      >
        {/* Score — dominant element */}
        <div className="flex-1 flex flex-col items-start pl-1 min-w-0">
          <span
            className="text-[9px] font-ui uppercase tracking-[0.15em] leading-none"
            style={{ color: "oklch(0.75 0.22 195 / 0.7)" }}
          >
            SCORE
          </span>
          <motion.span
            key={score}
            initial={{ y: -6, opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="text-[22px] font-display font-black leading-tight tabular-nums"
            style={{
              color: "oklch(0.97 0.02 250)",
              textShadow: "0 0 16px oklch(0.75 0.22 195 / 0.35)",
              letterSpacing: "-0.5px",
            }}
          >
            {score.toLocaleString()}
          </motion.span>
          <AnimatePresence>
            {isNewBest && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-[9px] font-display font-bold uppercase leading-none"
                style={{ color: "oklch(0.88 0.18 80)" }}
              >
                ★ BEST
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Divider */}
        <div
          className="w-px h-9 flex-shrink-0"
          style={{ background: "oklch(0.75 0.22 195 / 0.12)" }}
        />

        {/* Level pill */}
        <div className="flex flex-col items-center px-2 flex-shrink-0">
          <span
            className="text-[8px] font-ui uppercase tracking-widest leading-none"
            style={{ color: "oklch(0.48 0.04 260)" }}
          >
            LV
          </span>
          <span
            className="text-[16px] font-display font-black leading-tight"
            style={{ color: "oklch(0.82 0.2 195)" }}
          >
            {level}
          </span>
        </div>

        {/* Divider */}
        <div
          className="w-px h-9 flex-shrink-0"
          style={{ background: "oklch(0.75 0.22 195 / 0.12)" }}
        />

        {/* Shots remaining — clear pill countdown */}
        <div className="flex flex-col items-center px-2 flex-shrink-0">
          <span
            className="text-[8px] font-ui uppercase tracking-widest leading-none"
            style={{ color: "oklch(0.48 0.04 260)" }}
          >
            SHOTS
          </span>
          <span
            className="text-[16px] font-display font-black leading-tight tabular-nums"
            style={{
              color:
                shotsLeft <= 5 ? "oklch(0.72 0.22 25)" : "oklch(0.92 0.02 250)",
              textShadow:
                shotsLeft <= 5 ? "0 0 10px oklch(0.72 0.22 25 / 0.5)" : "none",
            }}
          >
            {shotsLeft}
          </span>
        </div>

        {/* Divider */}
        <div
          className="w-px h-9 flex-shrink-0"
          style={{ background: "oklch(0.75 0.22 195 / 0.12)" }}
        />

        {/* Coins */}
        <div className="flex flex-col items-center px-2 flex-shrink-0">
          <span
            className="text-[8px] font-ui uppercase tracking-widest leading-none"
            style={{ color: "oklch(0.48 0.04 260)" }}
          >
            🪙
          </span>
          <span
            className="text-[14px] font-display font-bold leading-tight tabular-nums"
            style={{ color: "oklch(0.88 0.18 80)" }}
          >
            {coins}
          </span>
        </div>

        {/* Divider */}
        <div
          className="w-px h-9 flex-shrink-0"
          style={{ background: "oklch(0.75 0.22 195 / 0.12)" }}
        />

        {/* Next bubble — inline preview */}
        <div className="flex flex-col items-center gap-0.5 px-1 flex-shrink-0">
          <span
            className="text-[8px] font-ui uppercase tracking-widest leading-none"
            style={{ color: "oklch(0.48 0.04 260)" }}
          >
            NEXT
          </span>
          <div
            className="w-7 h-7 rounded-full relative border"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${lightenHex(nextColor, 55)}, ${nextColor} 55%, ${darkenHex(nextColor, 35)})`,
              borderColor: "oklch(1 0 0 / 0.2)",
              boxShadow: `0 0 8px ${nextColor}66`,
            }}
          >
            {/* gloss */}
            <div
              className="absolute top-0.5 left-0.5 w-2.5 h-1.5 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.65) 0%, transparent 100%)",
              }}
            />
            {nextBubble.type !== "normal" && (
              <span className="absolute inset-0 flex items-center justify-center text-[9px] leading-none">
                {getTypeEmoji(nextBubble.type)}
              </span>
            )}
          </div>
        </div>

        {/* Divider */}
        <div
          className="w-px h-9 flex-shrink-0"
          style={{ background: "oklch(0.75 0.22 195 / 0.12)" }}
        />

        {/* Pause button */}
        <button
          type="button"
          onClick={onPause}
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all active:scale-90"
          style={{
            background: "oklch(0.18 0.03 270 / 0.6)",
            border: "1px solid oklch(0.35 0.05 270 / 0.5)",
          }}
          aria-label="Pause"
        >
          <div className="flex gap-[3px]">
            <div className="w-[3px] h-[14px] rounded-full bg-white/70" />
            <div className="w-[3px] h-[14px] rounded-full bg-white/70" />
          </div>
        </button>
      </div>

      {/* ── COMBO BANNER ── floats below bar, centered */}
      <AnimatePresence>
        {comboMultiplier > 1 && (
          <motion.div
            key="combo"
            initial={{ opacity: 0, scale: 0.75, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -4 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className="absolute left-1/2 -translate-x-1/2 top-[58px] flex items-center gap-1.5 px-3 py-1 rounded-full pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, oklch(0.22 0.08 60) 0%, oklch(0.18 0.06 70) 100%)",
              border: "1px solid oklch(0.82 0.19 80 / 0.5)",
              boxShadow: "0 0 16px oklch(0.82 0.19 80 / 0.35)",
            }}
          >
            <span className="text-sm leading-none">🔥</span>
            <span
              className="text-[13px] font-display font-black leading-none"
              style={{ color: "oklch(0.92 0.18 80)" }}
            >
              ×{comboMultiplier.toFixed(1)} COMBO
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function getTypeEmoji(type: BubbleType): string {
  const map: Partial<Record<BubbleType, string>> = {
    bomb: "💣",
    rainbow: "🌈",
    stone: "🪨",
    lightning: "⚡",
    target: "🎯",
  };
  return map[type] ?? "";
}

function lightenHex(hex: string, amt: number): string {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.min(255, r + amt)},${Math.min(255, g + amt)},${Math.min(255, b + amt)})`;
}

function darkenHex(hex: string, amt: number): string {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.max(0, r - amt)},${Math.max(0, g - amt)},${Math.max(0, b - amt)})`;
}
