import { BUBBLE_COLORS, type BubbleColorIndex } from "./constants";

export type BubbleType =
  | "normal"
  | "bomb"
  | "rainbow"
  | "stone"
  | "lightning"
  | "target";

export interface Bubble {
  id: number;
  row: number;
  col: number;
  x: number;
  y: number;
  colorIndex: BubbleColorIndex;
  type: BubbleType;
  hits: number; // for stone bubble (needs 2 hits)
  opacity: number; // for fade animations
  scale: number;
  dropping: boolean;
  dropVelocity: number;
  dropX: number;
  dropY: number;
}

export interface FlyingBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  colorIndex: BubbleColorIndex;
  type: BubbleType;
  bounceCount: number;
}

export interface FloatingScore {
  id: number;
  x: number;
  y: number;
  text: string;
  opacity: number;
  vy: number;
  color: string;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  opacity: number;
  life: number;
  maxLife: number;
}

let nextBubbleId = 1;
let nextScoreId = 1;
let nextParticleId = 1;

export function createBubble(
  row: number,
  col: number,
  x: number,
  y: number,
  colorIndex: BubbleColorIndex,
  type: BubbleType = "normal",
): Bubble {
  return {
    id: nextBubbleId++,
    row,
    col,
    x,
    y,
    colorIndex,
    type,
    hits: 0,
    opacity: 1,
    scale: 1,
    dropping: false,
    dropVelocity: 0,
    dropX: x,
    dropY: y,
  };
}

export function createFlyingBubble(
  x: number,
  y: number,
  angle: number, // in radians
  colorIndex: BubbleColorIndex,
  type: BubbleType,
  speed: number,
): FlyingBubble {
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    colorIndex,
    type,
    bounceCount: 0,
  };
}

export function createFloatingScore(
  x: number,
  y: number,
  text: string,
  color = "#FFD700",
): FloatingScore {
  return {
    id: nextScoreId++,
    x,
    y,
    text,
    opacity: 1,
    vy: -1.5,
    color,
  };
}

export function createParticles(
  x: number,
  y: number,
  color: string,
  count = 8,
): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const speed = 2 + Math.random() * 3;
    particles.push({
      id: nextParticleId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 3 + Math.random() * 3,
      color,
      opacity: 1,
      life: 0,
      maxLife: 30 + Math.random() * 20,
    });
  }
  return particles;
}

export function getBubbleColor(bubble: Bubble): string {
  if (bubble.type === "rainbow") return "rainbow";
  if (bubble.type === "stone") return "#777";
  return BUBBLE_COLORS[bubble.colorIndex] ?? BUBBLE_COLORS[0];
}

export function canMatch(a: Bubble, b: Bubble): boolean {
  if (a.type === "stone" || b.type === "stone") return false;
  if (a.type === "rainbow" || b.type === "rainbow") return true;
  return a.colorIndex === b.colorIndex;
}

export function getSpecialBubbleEmoji(type: BubbleType): string {
  switch (type) {
    case "bomb":
      return "💣";
    case "rainbow":
      return "🌈";
    case "stone":
      return "🪨";
    case "lightning":
      return "⚡";
    case "target":
      return "🎯";
    default:
      return "";
  }
}

export function drawGlossyBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colorHex: string,
  opacity = 1,
  scale = 1,
  type: BubbleType = "normal",
  hits = 0,
): void {
  const r = radius * scale;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);

  if (type === "stone") {
    // Stone bubble - grey rocky look
    const stoneGrad = ctx.createRadialGradient(
      -r * 0.3,
      -r * 0.3,
      r * 0.1,
      0,
      0,
      r,
    );
    stoneGrad.addColorStop(0, "#aaa");
    stoneGrad.addColorStop(0.5, "#777");
    stoneGrad.addColorStop(1, "#444");
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = stoneGrad;
    ctx.fill();

    // Crack for damaged stone
    if (hits > 0) {
      ctx.strokeStyle = "rgba(0,0,0,0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 0.5);
      ctx.lineTo(r * 0.1, 0);
      ctx.lineTo(-r * 0.1, r * 0.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.1, 0);
      ctx.lineTo(r * 0.4, r * 0.2);
      ctx.stroke();
    }
  } else if (type === "rainbow") {
    // Rainbow bubble
    const gradient = ctx.createConicGradient
      ? ctx.createConicGradient(0, 0, 0)
      : ctx.createLinearGradient(-r, 0, r, 0);

    const rainbowColors = [
      "#ff0000",
      "#ff7700",
      "#ffff00",
      "#00ff00",
      "#0000ff",
      "#8b00ff",
      "#ff0000",
    ];
    if ("addColorStop" in gradient) {
      rainbowColors.forEach((c, i) => {
        gradient.addColorStop(i / (rainbowColors.length - 1), c);
      });
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = gradient as CanvasGradient;
    ctx.fill();
  } else {
    // Normal / special bubble with color
    const mainGrad = ctx.createRadialGradient(
      -r * 0.3,
      -r * 0.4,
      r * 0.1,
      0,
      0,
      r,
    );
    mainGrad.addColorStop(0, lightenColor(colorHex, 60));
    mainGrad.addColorStop(0.6, colorHex);
    mainGrad.addColorStop(1, darkenColor(colorHex, 40));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = mainGrad;
    ctx.fill();
  }

  // Glossy highlight
  const highlight = ctx.createRadialGradient(
    -r * 0.25,
    -r * 0.35,
    r * 0.05,
    -r * 0.1,
    -r * 0.2,
    r * 0.5,
  );
  highlight.addColorStop(0, "rgba(255,255,255,0.7)");
  highlight.addColorStop(0.5, "rgba(255,255,255,0.15)");
  highlight.addColorStop(1, "rgba(255,255,255,0)");
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = highlight;
  ctx.fill();

  // Border
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Special emoji overlay for bomb/lightning/target
  if (type !== "normal" && type !== "stone" && type !== "rainbow") {
    ctx.font = `${r * 1.0}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(getSpecialBubbleEmoji(type), 0, 1);
  }

  ctx.restore();
}

function lightenColor(hex: string, amount: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return hex;
  const r = Math.min(255, Number.parseInt(result[1], 16) + amount);
  const g = Math.min(255, Number.parseInt(result[2], 16) + amount);
  const b = Math.min(255, Number.parseInt(result[3], 16) + amount);
  return `rgb(${r},${g},${b})`;
}

function darkenColor(hex: string, amount: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return hex;
  const r = Math.max(0, Number.parseInt(result[1], 16) - amount);
  const g = Math.max(0, Number.parseInt(result[2], 16) - amount);
  const b = Math.max(0, Number.parseInt(result[3], 16) - amount);
  return `rgb(${r},${g},${b})`;
}
