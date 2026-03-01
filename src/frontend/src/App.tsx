import { useMutation, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useActor } from "./hooks/useActor";

import {
  resumeAudioContext,
  setMusicEnabled,
  setSoundEnabled,
  startBackgroundMusic,
  stopBackgroundMusic,
} from "./game/audio";
import { getLevelTheme } from "./game/background";
import { THEME_CONFIGS } from "./game/background";
// Game imports
import type { GameCallbacks, GameEngine } from "./game/engine";
import {
  type LevelConfig,
  calculateCoinsEarned,
  calculateStars,
  fromBackendConfig,
  getDefaultLevelConfig,
} from "./game/levels";
import {
  type LocalProgress,
  addCoins,
  checkDailyReward,
  claimDailyReward,
  loadProgress,
  saveProgress,
  updateHighScore,
} from "./game/storage";

import { DailyReward } from "./components/game/DailyReward";
// Components
import { GameBackground } from "./components/game/GameBackground";
import { GameCanvas } from "./components/game/GameCanvas";
import { GameOverScreen } from "./components/game/GameOverScreen";
import { HUD } from "./components/game/HUD";
import { LevelCompleteScreen } from "./components/game/LevelCompleteScreen";
import { MainMenu } from "./components/game/MainMenu";
import { PauseMenu } from "./components/game/PauseMenu";
import { PowerBubbleBar } from "./components/game/PowerBubbleBar";

type Screen = "menu" | "game";

interface GameUIState {
  score: number;
  level: number;
  shotsLeft: number;
  comboMultiplier: number;
  nextBubble: {
    colorIndex: import("./game/constants").BubbleColorIndex;
    type: import("./game/bubbles").BubbleType;
  };
}

export default function App() {
  const { actor } = useActor();

  // Progress state
  const [progress, setProgress] = useState<LocalProgress>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>("menu");

  // Game state
  const [currentLevel, setCurrentLevel] = useState(progress.currentLevel);
  const [paused, setPaused] = useState(false);
  const [bgTransitioning, _setBgTransitioning] = useState(false);
  const [shakeActive, setShakeActive] = useState(false);

  // UI overlays
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [levelCompleteData, setLevelCompleteData] = useState({
    score: 0,
    stars: 0,
    coins: 0,
  });
  const [gameOverScore, setGameOverScore] = useState(0);
  const [dailyRewardCoins, setDailyRewardCoins] = useState(0);

  // Game UI live values (updated from engine callbacks)
  const [gameUI, setGameUI] = useState<GameUIState>({
    score: 0,
    level: 1,
    shotsLeft: 30,
    comboMultiplier: 1,
    nextBubble: { colorIndex: 0, type: "normal" },
  });

  const engineRef = useRef<GameEngine | null>(null);
  const levelConfigRef = useRef<LevelConfig | null>(null);

  // Power bubbles state – reset each level, each usable once
  const [powerBubbles, setPowerBubbles] = useState({
    blast: false, // true = already used this level
    colorClear: false,
    lightning: false,
  });

  // Refs for latest values accessible inside stable callbacks
  const currentLevelRef = useRef(currentLevel);
  currentLevelRef.current = currentLevel;
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Backend queries
  const { data: topScores = [] } = useQuery({
    queryKey: ["topScores"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopScores(BigInt(10));
    },
    enabled: !!actor,
    staleTime: 60_000,
  });

  const submitScoreMutation = useMutation({
    mutationFn: async (score: number) => {
      if (!actor) return;
      await actor.submitScore(progress.deviceId, BigInt(score));
    },
  });

  const claimRewardMutation = useMutation({
    mutationFn: async () => {
      if (!actor) return BigInt(0);
      return actor.claimDailyReward(progress.deviceId);
    },
  });

  // Check daily reward on menu open
  // biome-ignore lint/correctness/useExhaustiveDependencies: only want to trigger on screen change
  useEffect(() => {
    if (screen === "menu") {
      const { canClaim } = checkDailyReward(progress);
      if (canClaim) {
        const t = setTimeout(() => setShowDailyReward(true), 1000);
        return () => clearTimeout(t);
      }
    }
  }, [screen]);

  // Build level config
  const buildLevelConfig = useCallback(
    async (level: number): Promise<LevelConfig> => {
      if (actor) {
        try {
          const backendConfig = await actor.getLevelConfig(BigInt(level));
          if (backendConfig) {
            return fromBackendConfig(level, backendConfig);
          }
        } catch {
          // fallback to default
        }
      }
      return getDefaultLevelConfig(level);
    },
    [actor],
  );

  // Start music when screen/level changes
  useEffect(() => {
    if (screen === "game") {
      const theme = getLevelTheme(currentLevel);
      const musicTheme = THEME_CONFIGS[theme].musicTheme;
      if (progress.settings.musicEnabled) {
        startBackgroundMusic(musicTheme);
      }
    } else {
      stopBackgroundMusic();
    }
    return () => stopBackgroundMusic();
  }, [screen, currentLevel, progress.settings.musicEnabled]);

  // Sync settings to audio
  useEffect(() => {
    setSoundEnabled(progress.settings.soundEnabled);
    setMusicEnabled(progress.settings.musicEnabled);
  }, [progress.settings.soundEnabled, progress.settings.musicEnabled]);

  const handlePlayLevel = useCallback(
    async (level: number) => {
      resumeAudioContext();
      setCurrentLevel(level);
      const config = await buildLevelConfig(level);
      levelConfigRef.current = config;

      setGameUI({
        score: 0,
        level,
        shotsLeft: config.shotsLimit,
        comboMultiplier: 1,
        nextBubble: { colorIndex: 0, type: "normal" },
      });

      // Reset power bubbles for each new level
      setPowerBubbles({ blast: false, colorClear: false, lightning: false });

      setShowLevelComplete(false);
      setShowGameOver(false);
      setPaused(false);
      setScreen("game");
    },
    [buildLevelConfig],
  );

  const handleUsePower = useCallback(
    (type: "blast" | "colorClear" | "lightning") => {
      const engine = engineRef.current;
      if (!engine) return;

      setPowerBubbles((prev) => {
        if (prev[type]) return prev; // already used
        return { ...prev, [type]: true };
      });

      if (type === "blast") engine.activatePowerBlast();
      else if (type === "colorClear") engine.activatePowerColorClear();
      else if (type === "lightning") engine.activatePowerLightning();
    },
    [],
  );

  // Stable callbacks via useMemo (empty deps) – reads latest values through refs
  // This prevents GameCanvas from destroying/recreating the engine on every render
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally stable
  const callbacks = useMemo<GameCallbacks>(
    () => ({
      onScoreUpdate: (score) => {
        setGameUI((prev) => ({ ...prev, score }));
      },
      onLevelComplete: (score, stars) => {
        const lvl = currentLevelRef.current;
        const prog = progressRef.current;
        const coinsEarned = calculateCoinsEarned(stars, lvl);

        let updated = updateHighScore(prog, lvl, score);
        updated = addCoins(updated, coinsEarned);
        updated = {
          ...updated,
          currentLevel: Math.max(updated.currentLevel, lvl + 1),
        };
        saveProgress(updated);
        setProgress(updated);

        submitScoreMutation.mutate(score);

        setLevelCompleteData({ score, stars, coins: coinsEarned });
        setShowLevelComplete(true);
        stopBackgroundMusic();
      },
      onGameOver: (score) => {
        const lvl = currentLevelRef.current;
        const prog = progressRef.current;
        let updated = updateHighScore(prog, lvl, score);
        saveProgress(updated);
        setProgress(updated);

        submitScoreMutation.mutate(score);
        setGameOverScore(score);
        setShowGameOver(true);
        stopBackgroundMusic();
      },
      onCombo: (multiplier) => {
        setGameUI((prev) => ({ ...prev, comboMultiplier: multiplier }));
      },
      onScreenShake: () => {
        setShakeActive(true);
        setTimeout(() => setShakeActive(false), 600);
      },
      onShot: () => {
        setGameUI((prev) => ({
          ...prev,
          shotsLeft: Math.max(0, prev.shotsLeft - 1),
        }));
        const engine = engineRef.current;
        if (engine) {
          const state = engine.getState();
          setGameUI((prev) => ({ ...prev, nextBubble: state.nextBubble }));
        }
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const handlePause = () => {
    setPaused(true);
    engineRef.current?.pause();
  };

  const handleResume = () => {
    setPaused(false);
    engineRef.current?.resume();
  };

  const handleRestart = () => {
    setPaused(false);
    setShowGameOver(false);
    setShowLevelComplete(false);
    handlePlayLevel(currentLevel);
  };

  const handleMenu = () => {
    setPaused(false);
    setShowGameOver(false);
    setShowLevelComplete(false);
    setScreen("menu");
    stopBackgroundMusic();
  };

  const handleContinue = () => {
    setShowLevelComplete(false);
    handlePlayLevel(currentLevel + 1);
  };

  const handleToggleSound = () => {
    const updated = {
      ...progress,
      settings: {
        ...progress.settings,
        soundEnabled: !progress.settings.soundEnabled,
      },
    };
    saveProgress(updated);
    setProgress(updated);
    setSoundEnabled(!progress.settings.soundEnabled);
  };

  const handleToggleMusic = () => {
    const updated = {
      ...progress,
      settings: {
        ...progress.settings,
        musicEnabled: !progress.settings.musicEnabled,
      },
    };
    saveProgress(updated);
    setProgress(updated);
    const newEnabled = !progress.settings.musicEnabled;
    setMusicEnabled(newEnabled);
    if (!newEnabled) stopBackgroundMusic();
    else if (screen === "game") {
      const theme = getLevelTheme(currentLevel);
      startBackgroundMusic(THEME_CONFIGS[theme].musicTheme);
    }
  };

  const handleToggleBg = () => {
    const updated = {
      ...progress,
      settings: {
        ...progress.settings,
        animatedBg: !progress.settings.animatedBg,
      },
    };
    saveProgress(updated);
    setProgress(updated);
  };

  const handleDailyRewardClaim = () => {
    const { progress: updated, coinsEarned } = claimDailyReward(progress);
    saveProgress(updated);
    setProgress(updated);
    setDailyRewardCoins(coinsEarned);

    // Also try backend
    claimRewardMutation.mutate();
  };

  const handleDailyRewardClose = () => {
    setShowDailyReward(false);
  };

  const currentTheme = getLevelTheme(currentLevel);
  const highScore = progress.highScores[currentLevel] ?? 0;

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden"
      style={{ fontFamily: "Outfit, sans-serif" }}
    >
      {/* Dynamic background - always visible */}
      <GameBackground
        theme={currentTheme}
        animatedBg={progress.settings.animatedBg}
        transitioning={bgTransitioning}
      />

      {/* App content */}
      <div
        className="relative w-full h-full z-10"
        style={{ touchAction: "none" }}
      >
        <AnimatePresence mode="wait">
          {screen === "menu" ? (
            <motion.div
              key="menu"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="w-full h-full overflow-y-auto"
              style={{ overflowX: "hidden" }}
            >
              <MainMenu
                progress={progress}
                onProgressUpdate={setProgress}
                onPlay={handlePlayLevel}
                onDailyReward={() => setShowDailyReward(true)}
                topScores={topScores}
              />
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`w-full h-full relative flex items-center justify-center ${shakeActive ? "shake" : ""}`}
            >
              {/* Game canvas container - centered, max width for game area */}
              <div
                className="relative w-full h-full max-w-[430px] mx-auto"
                style={{ touchAction: "none" }}
              >
                {levelConfigRef.current && (
                  <GameCanvas
                    config={levelConfigRef.current}
                    callbacks={callbacks}
                    engineRef={engineRef}
                    paused={paused || showLevelComplete || showGameOver}
                  />
                )}

                {/* HUD overlay */}
                {!showLevelComplete && !showGameOver && (
                  <HUD
                    score={gameUI.score}
                    level={currentLevel}
                    coins={progress.coins}
                    shotsLeft={gameUI.shotsLeft}
                    comboMultiplier={gameUI.comboMultiplier}
                    nextBubble={gameUI.nextBubble}
                    highScore={highScore}
                    onPause={handlePause}
                  />
                )}

                {/* Power bubble bar – shown during active gameplay */}
                {!showLevelComplete && !showGameOver && !paused && (
                  <PowerBubbleBar
                    blastUsed={powerBubbles.blast}
                    colorClearUsed={powerBubbles.colorClear}
                    lightningUsed={powerBubbles.lightning}
                    onUsePower={handleUsePower}
                  />
                )}

                {/* Pause menu */}
                <PauseMenu
                  open={paused && !showLevelComplete && !showGameOver}
                  soundEnabled={progress.settings.soundEnabled}
                  musicEnabled={progress.settings.musicEnabled}
                  animatedBg={progress.settings.animatedBg}
                  onResume={handleResume}
                  onRestart={handleRestart}
                  onMenu={handleMenu}
                  onToggleSound={handleToggleSound}
                  onToggleMusic={handleToggleMusic}
                  onToggleBg={handleToggleBg}
                />

                {/* Level complete */}
                <LevelCompleteScreen
                  open={showLevelComplete}
                  level={currentLevel}
                  score={levelCompleteData.score}
                  stars={levelCompleteData.stars}
                  coinsEarned={levelCompleteData.coins}
                  onContinue={handleContinue}
                  onReplay={handleRestart}
                  onMenu={handleMenu}
                />

                {/* Game over */}
                <GameOverScreen
                  open={showGameOver}
                  score={gameOverScore}
                  highScore={highScore}
                  level={currentLevel}
                  onReplay={handleRestart}
                  onMenu={handleMenu}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Daily reward - shown on top of everything */}
      <DailyReward
        open={showDailyReward}
        streak={progress.dailyRewardStreak}
        onClaim={handleDailyRewardClaim}
        onClose={handleDailyRewardClose}
        coinsEarned={dailyRewardCoins}
      />
    </div>
  );
}
