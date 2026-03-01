// Dynamic background system with particles and themes

import type { LevelTheme } from "./constants";

export interface BackgroundParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  shape:
    | "circle"
    | "star"
    | "leaf"
    | "snowflake"
    | "candy"
    | "ember"
    | "bubble";
}

export interface ThemeConfig {
  bgImage: string;
  particleColor: string[];
  particleShape: BackgroundParticle["shape"];
  particleCount: number;
  particleSpeed: number;
  glowColor: string;
  overlayColor: string;
  musicTheme: string;
}

export const THEME_CONFIGS: Record<LevelTheme, ThemeConfig> = {
  space: {
    bgImage: "/assets/generated/bg-space-galaxy.dim_1920x1080.jpg",
    particleColor: ["#ffffff", "#aaaaff", "#ffaaff", "#aaffff"],
    particleShape: "star",
    particleCount: 60,
    particleSpeed: 0.3,
    glowColor: "rgba(150, 50, 255, 0.3)",
    overlayColor: "rgba(5, 0, 30, 0.3)",
    musicTheme: "space",
  },
  forest: {
    bgImage: "/assets/generated/bg-forest.dim_1920x1080.jpg",
    particleColor: ["#88cc44", "#44aa22", "#ccbb44", "#88aa22"],
    particleShape: "leaf",
    particleCount: 30,
    particleSpeed: 0.8,
    glowColor: "rgba(50, 200, 50, 0.2)",
    overlayColor: "rgba(0, 20, 0, 0.25)",
    musicTheme: "forest",
  },
  ocean: {
    bgImage: "/assets/generated/bg-ocean.dim_1920x1080.jpg",
    particleColor: ["#44aaff", "#aaccff", "#22bbcc", "#88ddff"],
    particleShape: "bubble",
    particleCount: 40,
    particleSpeed: 0.5,
    glowColor: "rgba(0, 100, 200, 0.3)",
    overlayColor: "rgba(0, 10, 40, 0.3)",
    musicTheme: "ocean",
  },
  fire: {
    bgImage: "/assets/generated/bg-fire-lava.dim_1920x1080.jpg",
    particleColor: ["#ff4400", "#ff8800", "#ffcc00", "#ff2200"],
    particleShape: "ember",
    particleCount: 50,
    particleSpeed: 1.5,
    glowColor: "rgba(255, 100, 0, 0.3)",
    overlayColor: "rgba(30, 0, 0, 0.3)",
    musicTheme: "fire",
  },
  ice: {
    bgImage: "/assets/generated/bg-ice-snow.dim_1920x1080.jpg",
    particleColor: ["#ffffff", "#aaddff", "#cceeff", "#eeffff"],
    particleShape: "snowflake",
    particleCount: 50,
    particleSpeed: 0.5,
    glowColor: "rgba(100, 200, 255, 0.2)",
    overlayColor: "rgba(0, 20, 40, 0.2)",
    musicTheme: "ice",
  },
  candy: {
    bgImage: "/assets/generated/bg-candy-land.dim_1920x1080.jpg",
    particleColor: ["#ff99cc", "#ff44aa", "#cc44ff", "#ff66dd", "#ffaaee"],
    particleShape: "candy",
    particleCount: 35,
    particleSpeed: 0.6,
    glowColor: "rgba(255, 100, 200, 0.25)",
    overlayColor: "rgba(30, 0, 20, 0.15)",
    musicTheme: "candy",
  },
  neon: {
    bgImage: "/assets/generated/bg-neon-arcade.dim_1920x1080.jpg",
    particleColor: ["#00ffff", "#ff00ff", "#00ff88", "#ff8800", "#8800ff"],
    particleShape: "star",
    particleCount: 40,
    particleSpeed: 1.0,
    glowColor: "rgba(0, 255, 255, 0.2)",
    overlayColor: "rgba(0, 0, 20, 0.4)",
    musicTheme: "neon",
  },
};

export function getLevelTheme(level: number): LevelTheme {
  const themes: LevelTheme[] = [
    "space",
    "forest",
    "ocean",
    "fire",
    "ice",
    "candy",
    "neon",
  ];
  return themes[(level - 1) % themes.length];
}

export function createParticles(
  count: number,
  width: number,
  height: number,
  config: ThemeConfig,
): BackgroundParticle[] {
  const particles: BackgroundParticle[] = [];
  for (let i = 0; i < count; i++) {
    particles.push(createParticle(width, height, config));
  }
  return particles;
}

export function createParticle(
  width: number,
  height: number,
  config: ThemeConfig,
): BackgroundParticle {
  const shape = config.particleShape;
  const color =
    config.particleColor[
      Math.floor(Math.random() * config.particleColor.length)
    ];

  let vx = (Math.random() - 0.5) * config.particleSpeed;
  let vy = -config.particleSpeed * (0.3 + Math.random() * 0.7);

  // Adjust velocity based on particle type
  if (shape === "ember" || shape === "bubble") {
    vy = -Math.abs(vy); // Always go up
    vx = (Math.random() - 0.5) * config.particleSpeed;
  } else if (shape === "snowflake" || shape === "leaf" || shape === "candy") {
    vy = Math.abs(vy) * 0.5; // Fall down
  }

  return {
    x: Math.random() * width,
    y:
      shape === "ember" || shape === "bubble"
        ? height + Math.random() * 50
        : -20 + Math.random() * height,
    vx,
    vy,
    size: 2 + Math.random() * 4,
    opacity: 0.4 + Math.random() * 0.6,
    color,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.05,
    shape,
  };
}

export function updateParticles(
  particles: BackgroundParticle[],
  width: number,
  height: number,
  _config: ThemeConfig,
): void {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;

    // Wrap around
    if (p.y < -20) p.y = height + 20;
    if (p.y > height + 20) {
      p.y = -20;
      p.x = Math.random() * width;
    }
    if (p.x < -20) p.x = width + 20;
    if (p.x > width + 20) p.x = -20;
  }
}

export function drawParticle(
  ctx: CanvasRenderingContext2D,
  p: BackgroundParticle,
): void {
  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  switch (p.shape) {
    case "star":
      drawStar(ctx, p.size);
      break;
    case "circle":
    case "bubble":
    case "ember":
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      if (p.shape === "bubble") {
        ctx.globalAlpha = p.opacity * 0.5;
        ctx.strokeStyle = "white";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      break;
    case "leaf":
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "snowflake":
      drawSnowflake(ctx, p.size);
      break;
    case "candy":
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 1;
      ctx.stroke();
      break;
  }

  ctx.restore();
}

function drawStar(ctx: CanvasRenderingContext2D, size: number): void {
  const spikes = 4;
  const outerRadius = size;
  const innerRadius = size * 0.4;

  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(r * Math.cos(angle), r * Math.sin(angle));
    else ctx.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fill();
}

function drawSnowflake(ctx: CanvasRenderingContext2D, size: number): void {
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
    ctx.stroke();
  }
  // Center dot
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
}
