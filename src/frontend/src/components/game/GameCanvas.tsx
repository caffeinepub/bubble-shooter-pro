import { resumeAudioContext } from "@/game/audio";
import { GAME_HEIGHT, GAME_WIDTH } from "@/game/constants";
import { type GameCallbacks, GameEngine } from "@/game/engine";
import type { LevelConfig } from "@/game/levels";
import { clampAngle, getShootAngle } from "@/game/physics";
import { useCallback, useEffect, useRef } from "react";

interface GameCanvasProps {
  config: LevelConfig;
  callbacks: GameCallbacks;
  engineRef: React.MutableRefObject<GameEngine | null>;
  paused: boolean;
}

export function GameCanvas({
  config,
  callbacks,
  engineRef,
  paused,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isAimingRef = useRef(false);

  // Convert screen coords to game coords
  const toGameCoords = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: clientX, y: clientY };

    const rect = canvas.getBoundingClientRect();
    const scaleX = GAME_WIDTH / rect.width;
    const scaleY = GAME_HEIGHT / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const handleAim = useCallback(
    (clientX: number, clientY: number) => {
      const engine = engineRef.current;
      if (!engine) return;

      const { x, y } = toGameCoords(clientX, clientY);
      const shooterX = GAME_WIDTH / 2;
      const shooterY = GAME_HEIGHT - 80;

      const rawAngle = getShootAngle(shooterX, shooterY, x, y);
      const angle = clampAngle(rawAngle);
      engine.setAimAngle(angle);
    },
    [engineRef, toGameCoords],
  );

  const handleShoot = useCallback(() => {
    resumeAudioContext();
    engineRef.current?.shoot();
  }, [engineRef]);

  // Mouse events
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (paused) return;
      handleAim(e.clientX, e.clientY);
    },
    [handleAim, paused],
  );

  const handleMouseClick = useCallback(
    (e: MouseEvent) => {
      if (paused) return;
      e.preventDefault();
      handleAim(e.clientX, e.clientY);
      handleShoot();
    },
    [handleAim, handleShoot, paused],
  );

  // Touch events
  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      e.preventDefault();
      if (paused) return;
      isAimingRef.current = true;
      resumeAudioContext();
      const touch = e.touches[0];
      if (touch) handleAim(touch.clientX, touch.clientY);
    },
    [handleAim, paused],
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      e.preventDefault();
      if (paused || !isAimingRef.current) return;
      const touch = e.touches[0];
      if (touch) handleAim(touch.clientX, touch.clientY);
    },
    [handleAim, paused],
  );

  const handleTouchEnd = useCallback(
    (e: TouchEvent) => {
      e.preventDefault();
      if (paused) return;
      const touch = e.changedTouches[0];
      if (touch) {
        handleAim(touch.clientX, touch.clientY);
        handleShoot();
      }
      isAimingRef.current = false;
    },
    [handleAim, handleShoot, paused],
  );

  // Canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  // Initialize engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, config, callbacks);
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [config, callbacks, engineRef]);

  // Pause/resume
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (paused) {
      engine.pause();
    } else {
      engine.resume();
    }
  }, [paused, engineRef]);

  // Attach events to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("click", handleMouseClick);
    canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvas.addEventListener("touchend", handleTouchEnd, { passive: false });

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("click", handleMouseClick);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  }, [
    handleMouseMove,
    handleMouseClick,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  ]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full"
      style={{ touchAction: "none" }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        style={{ display: "block" }}
      />
    </div>
  );
}
