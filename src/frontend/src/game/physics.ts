import type { FlyingBubble } from "./bubbles";
import type { Bubble } from "./bubbles";
import {
  BUBBLE_RADIUS,
  GAME_WIDTH,
  MAX_TRAJECTORY_BOUNCES,
  SHOOTER_SPEED,
} from "./constants";
import { getBubbleX, getBubbleY, snapToGrid } from "./grid";

export interface TrajectoryPoint {
  x: number;
  y: number;
}

export interface TrajectorySegment {
  points: TrajectoryPoint[];
}

export function calculateTrajectory(
  startX: number,
  startY: number,
  angle: number, // radians
  grid: Map<string, Bubble>,
  gridOffsetY: number,
  maxY = 50, // top boundary
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [{ x: startX, y: startY }];

  let x = startX;
  let y = startY;
  let vx = Math.cos(angle);
  let vy = Math.sin(angle);
  let bounces = 0;

  const step = 8;

  for (let i = 0; i < 500; i++) {
    x += vx * step;
    y += vy * step;

    // Wall bounce
    if (x - BUBBLE_RADIUS <= 0) {
      x = BUBBLE_RADIUS;
      vx = Math.abs(vx);
      bounces++;
    } else if (x + BUBBLE_RADIUS >= GAME_WIDTH) {
      x = GAME_WIDTH - BUBBLE_RADIUS;
      vx = -Math.abs(vx);
      bounces++;
    }

    points.push({ x, y });

    // Stop at max bounces
    if (bounces > MAX_TRAJECTORY_BOUNCES) break;

    // Stop at top
    if (y <= maxY) break;

    // Check collision with grid
    const collision = checkBubbleGridCollision(x, y, grid, gridOffsetY);
    if (collision) break;
  }

  return points;
}

export function checkBubbleGridCollision(
  x: number,
  y: number,
  grid: Map<string, Bubble>,
  gridOffsetY: number,
): boolean {
  for (const bubble of grid.values()) {
    const bx = getBubbleX(bubble.col, bubble.row);
    const by = getBubbleY(bubble.row, gridOffsetY);
    const dist = Math.hypot(x - bx, y - by);
    if (dist < BUBBLE_RADIUS * 1.9) {
      return true;
    }
  }
  return false;
}

export function updateFlyingBubble(
  bubble: FlyingBubble,
  dt: number,
  grid: Map<string, Bubble>,
  gridOffsetY: number,
): { hit: boolean; x: number; y: number } {
  const moveX = bubble.vx * dt;
  const moveY = bubble.vy * dt;

  let newX = bubble.x + moveX;
  let newY = bubble.y + moveY;

  // Wall bounce
  if (newX - BUBBLE_RADIUS <= 0) {
    newX = BUBBLE_RADIUS;
    bubble.vx = Math.abs(bubble.vx);
    bubble.bounceCount++;
  } else if (newX + BUBBLE_RADIUS >= GAME_WIDTH) {
    newX = GAME_WIDTH - BUBBLE_RADIUS;
    bubble.vx = -Math.abs(bubble.vx);
    bubble.bounceCount++;
  }

  bubble.x = newX;
  bubble.y = newY;

  // Check collision with grid
  const hit = checkBubbleGridCollision(newX, newY, grid, gridOffsetY);

  // Also check top wall
  if (newY - BUBBLE_RADIUS <= 0) {
    bubble.y = BUBBLE_RADIUS;
    return { hit: true, x: newX, y: BUBBLE_RADIUS };
  }

  return { hit, x: newX, y: newY };
}

export function getShootAngle(
  shooterX: number,
  shooterY: number,
  targetX: number,
  targetY: number,
): number {
  const dx = targetX - shooterX;
  const dy = targetY - shooterY;
  return Math.atan2(dy, dx);
}

export function clampAngle(angle: number): number {
  // Ensure we can only shoot upward (between 15deg and 165deg from right)
  // In canvas coords, up is negative Y
  // angle from atan2: shooting up means negative dy, so angle in range (-PI, 0)
  // We want to prevent shooting nearly horizontally or downward

  const upAngleMin = -Math.PI + 0.26; // ~-165 degrees (can shoot far left-upward)
  const upAngleMax = -0.26; // ~-15 degrees (can shoot far right-upward)

  if (angle > upAngleMax) return upAngleMax;
  if (angle < upAngleMin) return upAngleMin;
  return angle;
}
