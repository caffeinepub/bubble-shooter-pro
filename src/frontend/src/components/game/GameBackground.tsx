import {
  type BackgroundParticle,
  THEME_CONFIGS,
  createParticle,
  createParticles,
  drawParticle,
  updateParticles,
} from "@/game/background";
import type { LevelTheme } from "@/game/constants";
import { useCallback, useEffect, useRef, useState } from "react";

interface GameBackgroundProps {
  theme: LevelTheme;
  animatedBg: boolean;
  transitioning: boolean;
}

export function GameBackground({
  theme,
  animatedBg,
  transitioning,
}: GameBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<BackgroundParticle[]>([]);
  const rafRef = useRef<number>(0);
  const themeRef = useRef(theme);
  const [opacity, setOpacity] = useState(1);
  const [bgLoaded, setBgLoaded] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const config = THEME_CONFIGS[theme];

  // Handle theme transition
  useEffect(() => {
    if (theme !== themeRef.current) {
      setOpacity(0);
      const t = setTimeout(() => {
        themeRef.current = theme;
        setOpacity(1);
        setBgLoaded(false);
      }, 400);
      return () => clearTimeout(t);
    }
  }, [theme]);

  // Parallax on mouse/touch
  const handleMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    const x = "touches" in e ? (e.touches[0]?.clientX ?? 0) : e.clientX;
    const y = "touches" in e ? (e.touches[0]?.clientY ?? 0) : e.clientY;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    setParallax({
      x: ((x - cx) / cx) * 15,
      y: ((y - cy) / cy) * 10,
    });
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove as EventListener);
    window.addEventListener("touchmove", handleMouseMove as EventListener, {
      passive: true,
    });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove as EventListener);
      window.removeEventListener("touchmove", handleMouseMove as EventListener);
    };
  }, [handleMouseMove]);

  // Particle animation
  // biome-ignore lint/correctness/useExhaustiveDependencies: config object changes with theme, that's intentional
  useEffect(() => {
    if (!animatedBg) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particlesRef.current = createParticles(
        config.particleCount,
        canvas.width,
        canvas.height,
        config,
      );
    };

    resize();
    window.addEventListener("resize", resize);

    let running = true;
    const animate = () => {
      if (!running) return;
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      updateParticles(particlesRef.current, width, height, config);

      // Refill if needed
      while (particlesRef.current.length < config.particleCount) {
        particlesRef.current.push(createParticle(width, height, config));
      }

      for (const p of particlesRef.current) {
        drawParticle(ctx, p);
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [animatedBg, theme, config]);

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden"
      style={{ zIndex: 0 }}
    >
      {/* BG image with parallax */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          opacity,
          transition: "opacity 0.8s ease-in-out",
          transform: `translate(${parallax.x}px, ${parallax.y}px) scale(1.05)`,
          transformOrigin: "center center",
        }}
      >
        <img
          src={config.bgImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          onLoad={() => setBgLoaded(true)}
          style={{ opacity: bgLoaded ? 1 : 0, transition: "opacity 0.5s" }}
        />
        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to bottom, ${config.overlayColor}, rgba(0,0,0,0.1))`,
          }}
        />
      </div>

      {/* Particle canvas */}
      {animatedBg && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{
            opacity: opacity * 0.8,
            transition: "opacity 0.8s ease-in-out",
          }}
        />
      )}

      {/* Glow overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, ${config.glowColor} 0%, transparent 70%)`,
          opacity: opacity,
          transition: "opacity 0.8s ease-in-out",
        }}
      />

      {/* Transition overlay */}
      {transitioning && (
        <div
          className="absolute inset-0 bg-black pointer-events-none"
          style={{ animation: "bg-fade-in 0.4s ease-in-out forwards" }}
        />
      )}
    </div>
  );
}
