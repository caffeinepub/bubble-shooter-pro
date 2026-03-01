import { motion } from "motion/react";

interface PowerBubbleBarProps {
  blastUsed: boolean;
  colorClearUsed: boolean;
  lightningUsed: boolean;
  onUsePower: (type: "blast" | "colorClear" | "lightning") => void;
}

interface PowerButtonProps {
  emoji: string;
  label: string;
  used: boolean;
  onClick: () => void;
  glowColor: string;
}

function PowerButton({
  emoji,
  label,
  used,
  onClick,
  glowColor,
}: PowerButtonProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <motion.button
        onClick={onClick}
        disabled={used}
        whileHover={used ? {} : { scale: 1.12 }}
        whileTap={used ? {} : { scale: 0.92 }}
        animate={
          used
            ? { opacity: 0.45 }
            : {
                boxShadow: [
                  `0 0 8px 2px ${glowColor}66`,
                  `0 0 18px 5px ${glowColor}aa`,
                  `0 0 8px 2px ${glowColor}66`,
                ],
              }
        }
        transition={
          used
            ? {}
            : {
                boxShadow: {
                  duration: 1.8,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                },
              }
        }
        style={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          border: used
            ? "2px solid rgba(255,255,255,0.15)"
            : `2px solid ${glowColor}`,
          background: used
            ? "rgba(40,40,60,0.6)"
            : "radial-gradient(circle at 38% 32%, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0.55) 100%)",
          backdropFilter: "blur(8px)",
          cursor: used ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          position: "relative",
          overflow: "hidden",
        }}
        aria-label={`${label}${used ? " (used)" : ""}`}
      >
        {/* inner gloss */}
        {!used && (
          <span
            style={{
              position: "absolute",
              top: 4,
              left: 8,
              width: 18,
              height: 10,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.28)",
              pointerEvents: "none",
            }}
          />
        )}
        <span style={{ lineHeight: 1, userSelect: "none" }}>
          {used ? "✓" : emoji}
        </span>
      </motion.button>
      <span
        style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.06em",
          color: used ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.85)",
          textTransform: "uppercase",
          fontFamily: "Outfit, sans-serif",
          textShadow: used ? "none" : `0 0 6px ${glowColor}`,
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function PowerBubbleBar({
  blastUsed,
  colorClearUsed,
  lightningUsed,
  onUsePower,
}: PowerBubbleBarProps) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 12,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        gap: 18,
        pointerEvents: "none",
        zIndex: 20,
      }}
    >
      {/* Backdrop pill */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 18,
          background: "rgba(10, 8, 28, 0.62)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 40,
          padding: "10px 24px 8px",
          pointerEvents: "all",
        }}
      >
        {/* Label */}
        <div
          style={{
            position: "absolute",
            top: -10,
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 8,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: "rgba(255,255,255,0.45)",
            textTransform: "uppercase",
            fontFamily: "Outfit, sans-serif",
            whiteSpace: "nowrap",
            background: "rgba(10, 8, 28, 0.85)",
            padding: "2px 8px",
            borderRadius: 6,
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          Power Bubbles · 1× per level
        </div>

        <PowerButton
          emoji="💥"
          label="Blast"
          used={blastUsed}
          onClick={() => onUsePower("blast")}
          glowColor="#ff6600"
        />

        <PowerButton
          emoji="🌈"
          label="Color"
          used={colorClearUsed}
          onClick={() => onUsePower("colorClear")}
          glowColor="#ff44ff"
        />

        <PowerButton
          emoji="⚡"
          label="Storm"
          used={lightningUsed}
          onClick={() => onUsePower("lightning")}
          glowColor="#ffe000"
        />
      </motion.div>
    </div>
  );
}
