import { Home, Image, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface PauseMenuProps {
  open: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  animatedBg: boolean;
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleBg: () => void;
}

export function PauseMenu({
  open,
  soundEnabled,
  musicEnabled,
  animatedBg,
  onResume,
  onRestart,
  onMenu,
  onToggleSound,
  onToggleMusic,
  onToggleBg,
}: PauseMenuProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-30 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="glass rounded-3xl p-6 w-72 flex flex-col items-center gap-4"
            style={{
              border: "1px solid rgba(0, 255, 255, 0.2)",
              boxShadow: "0 0 40px rgba(0,255,255,0.1)",
            }}
          >
            {/* Title */}
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-2"
                style={{
                  background: "rgba(0,255,255,0.1)",
                  border: "1px solid rgba(0,255,255,0.3)",
                }}
              >
                <span className="text-2xl">⏸</span>
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground neon-cyan">
                PAUSED
              </h2>
              <p className="text-xs text-muted-foreground font-ui">
                Game is paused
              </p>
            </div>

            {/* Action buttons */}
            <div className="w-full flex flex-col gap-2">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-3 rounded-xl font-display font-bold text-base transition-all active:scale-95 flex items-center justify-center gap-2"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.75 0.22 195), oklch(0.6 0.25 220))",
                  color: "oklch(0.05 0.01 200)",
                  boxShadow: "0 0 20px oklch(0.75 0.22 195 / 0.4)",
                }}
              >
                <Play className="w-4 h-4" />
                RESUME
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="w-full py-3 rounded-xl font-display font-bold text-base glass transition-all active:scale-95 flex items-center justify-center gap-2 text-foreground"
              >
                <RotateCcw className="w-4 h-4" />
                RESTART
              </button>

              <button
                type="button"
                onClick={onMenu}
                className="w-full py-3 rounded-xl font-display font-bold text-base transition-all active:scale-95 flex items-center justify-center gap-2 text-destructive"
                style={{
                  background: "rgba(255,50,50,0.1)",
                  border: "1px solid rgba(255,50,50,0.3)",
                }}
              >
                <Home className="w-4 h-4" />
                MENU
              </button>
            </div>

            {/* Settings toggles */}
            <div className="w-full border-t border-white/10 pt-4 flex flex-col gap-3">
              <p className="text-xs text-muted-foreground font-ui uppercase tracking-wider text-center">
                Settings
              </p>

              <div className="flex justify-around">
                <ToggleButton
                  icon={
                    soundEnabled ? (
                      <Volume2 className="w-5 h-5" />
                    ) : (
                      <VolumeX className="w-5 h-5" />
                    )
                  }
                  label="SFX"
                  active={soundEnabled}
                  onClick={onToggleSound}
                />
                <ToggleButton
                  icon={<span className="text-base">🎵</span>}
                  label="Music"
                  active={musicEnabled}
                  onClick={onToggleMusic}
                />
                <ToggleButton
                  icon={<Image className="w-5 h-5" />}
                  label="Anim BG"
                  active={animatedBg}
                  onClick={onToggleBg}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ToggleButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1 transition-all active:scale-90"
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
        style={{
          background: active ? "rgba(0,255,255,0.2)" : "rgba(255,255,255,0.05)",
          border: active
            ? "1px solid rgba(0,255,255,0.4)"
            : "1px solid rgba(255,255,255,0.1)",
          color: active ? "oklch(0.75 0.22 195)" : "oklch(0.5 0.05 260)",
        }}
      >
        {icon}
      </div>
      <span className="text-[9px] font-ui text-muted-foreground">{label}</span>
    </button>
  );
}
