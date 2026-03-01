import {
  playBounce,
  playCombo,
  playGameOver,
  playLevelComplete,
  playPop,
  playShoot,
} from "./audio";
import {
  type Bubble,
  type BubbleType,
  type FloatingScore,
  type FlyingBubble,
  type Particle,
  createBubble,
  createParticles as createBubbleParticles,
  createFloatingScore,
  createFlyingBubble,
  drawGlossyBubble,
  getBubbleColor,
} from "./bubbles";
import {
  BASE_POP_SCORE,
  BUBBLE_COLORS,
  BUBBLE_RADIUS,
  type BubbleColorIndex,
  COMBO_MULTIPLIER_INCREMENT,
  DANGER_ZONE_Y,
  DROPPED_BUBBLE_SCORE,
  GAME_HEIGHT,
  GAME_WIDTH,
  MAX_COMBO_MULTIPLIER,
  SHOOTER_SPEED,
  TARGET_BUBBLE_BONUS,
} from "./constants";
import {
  findFloatingBubbles,
  findMatchingGroup,
  generateInitialGrid,
  getBombTargets,
  getBubbleX,
  getBubbleY,
  getGridKey,
  getLightningTargets,
  getNeighborKeys,
  shiftGridDown,
  snapToGrid,
} from "./grid";
import type { LevelConfig } from "./levels";
import { updateFlyingBubble } from "./physics";

export type GameStatus =
  | "idle"
  | "playing"
  | "paused"
  | "levelComplete"
  | "gameOver";

export interface GameState {
  status: GameStatus;
  score: number;
  level: number;
  shotsLeft: number;
  comboMultiplier: number;
  comboCount: number;
  grid: Map<string, Bubble>;
  flyingBubble: FlyingBubble | null;
  currentBubble: { colorIndex: BubbleColorIndex; type: BubbleType };
  nextBubble: { colorIndex: BubbleColorIndex; type: BubbleType };
  floatingScores: FloatingScore[];
  particles: Particle[];
  aimAngle: number;
  isAiming: boolean;
  gridOffsetY: number;
  shotsSinceLastPush: number;
  screenShake: boolean;
  droppingBubbles: Array<Bubble & { vx: number }>;
}

export interface GameCallbacks {
  onScoreUpdate: (score: number) => void;
  onLevelComplete: (score: number, stars: number) => void;
  onGameOver: (score: number) => void;
  onCombo: (multiplier: number) => void;
  onScreenShake: () => void;
  onShot: () => void;
}

function randomBubble(
  numColors: number,
  specialFreq: number,
): { colorIndex: BubbleColorIndex; type: BubbleType } {
  const colorIndex = Math.floor(Math.random() * numColors) as BubbleColorIndex;
  let type: BubbleType = "normal";

  const rand = Math.random() * 100;
  if (rand < specialFreq * 0.15) {
    const specials: BubbleType[] = [
      "bomb",
      "rainbow",
      "stone",
      "lightning",
      "target",
    ];
    type = specials[Math.floor(Math.random() * specials.length)];
  }

  return { colorIndex, type };
}

export function createInitialState(config: LevelConfig): GameState {
  const grid = generateInitialGrid(
    config.numRows,
    config.numColors,
    config.specialFreq,
  );
  return {
    status: "idle",
    score: 0,
    level: config.level,
    shotsLeft: config.shotsLimit,
    comboMultiplier: 1,
    comboCount: 0,
    grid,
    flyingBubble: null,
    currentBubble: randomBubble(config.numColors, config.specialFreq),
    nextBubble: randomBubble(config.numColors, config.specialFreq),
    floatingScores: [],
    particles: [],
    aimAngle: -Math.PI / 2,
    isAiming: false,
    gridOffsetY: 0,
    shotsSinceLastPush: 0,
    screenShake: false,
    droppingBubbles: [],
  };
}

export class GameEngine {
  private state: GameState;
  private config: LevelConfig;
  private callbacks: GameCallbacks;
  private lastTime = 0;
  private rafId = 0;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private targetScores: [number, number, number];

  constructor(
    canvas: HTMLCanvasElement,
    config: LevelConfig,
    callbacks: GameCallbacks,
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.config = config;
    this.callbacks = callbacks;
    this.targetScores = config.targetScores;
    this.state = createInitialState(config);
  }

  getState(): GameState {
    return this.state;
  }

  start(): void {
    this.state.status = "playing";
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  pause(): void {
    if (this.state.status === "playing") {
      this.state.status = "paused";
      cancelAnimationFrame(this.rafId);
    }
  }

  resume(): void {
    if (this.state.status === "paused") {
      this.state.status = "playing";
      this.lastTime = performance.now();
      this.gameLoop(this.lastTime);
    }
  }

  destroy(): void {
    cancelAnimationFrame(this.rafId);
  }

  setAimAngle(angle: number): void {
    this.state.aimAngle = angle;
    this.state.isAiming = true;
  }

  shoot(): void {
    if (
      this.state.status !== "playing" ||
      this.state.flyingBubble !== null ||
      this.state.shotsLeft <= 0
    )
      return;

    const shooterX = GAME_WIDTH / 2;
    const shooterY = GAME_HEIGHT - 80;

    const { colorIndex, type } = this.state.currentBubble;

    this.state.flyingBubble = createFlyingBubble(
      shooterX,
      shooterY,
      this.state.aimAngle,
      colorIndex,
      type,
      SHOOTER_SPEED,
    );

    this.state.shotsLeft--;
    this.state.shotsSinceLastPush++;

    // Advance bubbles
    this.state.currentBubble = this.state.nextBubble;
    this.state.nextBubble = randomBubble(
      this.config.numColors,
      this.config.specialFreq,
    );

    playShoot();
    this.callbacks.onShot();
  }

  private gameLoop = (time: number): void => {
    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;

    this.update(dt);
    this.render();

    if (this.state.status === "playing") {
      this.rafId = requestAnimationFrame(this.gameLoop);
    }
  };

  private update(dt: number): void {
    this.updateFlyingBubble(dt);
    this.updateParticles();
    this.updateFloatingScores();
    this.updateDroppingBubbles(dt);
    this.checkDangerZone();
  }

  private updateFlyingBubble(dt: number): void {
    if (!this.state.flyingBubble) return;

    const result = updateFlyingBubble(
      this.state.flyingBubble,
      dt,
      this.state.grid,
      this.state.gridOffsetY,
    );

    if (
      this.state.flyingBubble.bounceCount >
      this.state.flyingBubble.bounceCount - 1
    ) {
      // Bounced - play sound once
    }

    if (result.hit) {
      this.placeBubble(result.x, result.y);
    }
  }

  private placeBubble(x: number, y: number): void {
    if (!this.state.flyingBubble) return;

    const { colorIndex, type } = this.state.flyingBubble;
    this.state.flyingBubble = null;

    const snapPos = snapToGrid(x, y, this.state.gridOffsetY, this.state.grid);
    if (!snapPos) {
      // Can't place - game over risk
      return;
    }

    const { row, col } = snapPos;
    const bx = getBubbleX(col, row);
    const by = getBubbleY(row, this.state.gridOffsetY);

    const newBubble = createBubble(row, col, bx, by, colorIndex, type);
    this.state.grid.set(getGridKey(row, col), newBubble);

    // Handle special bubble effects
    if (type === "bomb") {
      this.handleBomb(row, col);
    } else if (type === "lightning") {
      this.handleLightning(row, newBubble);
    } else {
      this.processMatches(newBubble);
    }

    // Check if we should push rows down
    if (this.state.shotsSinceLastPush >= this.config.pushAfterShots) {
      this.state.shotsSinceLastPush = 0;
      this.pushRowsDown();
    }

    // Check level complete
    if (this.state.grid.size === 0) {
      this.triggerLevelComplete();
    }
  }

  private handleBomb(row: number, col: number): void {
    const targets = getBombTargets(this.state.grid, row, col);
    const bombBubble = this.state.grid.get(getGridKey(row, col));

    // Also remove the bomb itself
    this.state.grid.delete(getGridKey(row, col));

    let score = 0;
    for (const key of targets) {
      const bubble = this.state.grid.get(key);
      if (bubble) {
        const color = getBubbleColor(bubble);
        const particles = createBubbleParticles(bubble.x, bubble.y, color);
        this.state.particles.push(...particles);
        this.state.grid.delete(key);
        score += BASE_POP_SCORE * this.state.comboMultiplier;
      }
    }

    if (bombBubble && score > 0) {
      const fs = createFloatingScore(
        bombBubble.x,
        bombBubble.y,
        `+${Math.round(score)} 💣`,
        "#ff6600",
      );
      this.state.floatingScores.push(fs);
    }

    this.state.score += Math.round(score);
    this.callbacks.onScoreUpdate(this.state.score);

    // Drop floating bubbles
    this.dropFloatingBubbles();
    playPop(3);
  }

  private handleLightning(row: number, bubble: Bubble): void {
    const targets = getLightningTargets(this.state.grid, row);
    this.state.grid.delete(getGridKey(row, bubble.col));

    let score = 0;
    for (const key of targets) {
      const b = this.state.grid.get(key);
      if (b) {
        const color = getBubbleColor(b);
        const particles = createBubbleParticles(b.x, b.y, color);
        this.state.particles.push(...particles);
        this.state.grid.delete(key);
        score += BASE_POP_SCORE * this.state.comboMultiplier;
      }
    }

    const fs = createFloatingScore(
      bubble.x,
      bubble.y,
      `+${Math.round(score)} ⚡`,
      "#ffff00",
    );
    this.state.floatingScores.push(fs);
    this.state.score += Math.round(score);
    this.callbacks.onScoreUpdate(this.state.score);

    this.dropFloatingBubbles();
    playPop(4);

    if (targets.length >= 4) {
      this.state.screenShake = true;
      this.callbacks.onScreenShake();
    }
  }

  private processMatches(bubble: Bubble): void {
    const key = getGridKey(bubble.row, bubble.col);

    // Handle stone bubble
    if (bubble.type === "stone") {
      const newHits = (bubble.hits ?? 0) + 1;
      // Update the bubble reference in the grid with the new hit count
      const updatedBubble = { ...bubble, hits: newHits };
      this.state.grid.set(key, updatedBubble);
      if (newHits < 2) return; // needs another hit
      // Second hit: remove the stone bubble
      this.state.grid.delete(key);
      const color = getBubbleColor(updatedBubble);
      const particles = createBubbleParticles(bubble.x, bubble.y, color, 8);
      this.state.particles.push(...particles);
      this.dropFloatingBubbles();
      if (this.state.grid.size === 0) this.triggerLevelComplete();
      return;
    }

    // Handle target bubble
    if (bubble.type === "target") {
      this.state.score += TARGET_BUBBLE_BONUS;
      const fs = createFloatingScore(
        bubble.x,
        bubble.y,
        `+${TARGET_BUBBLE_BONUS} 🎯`,
        "#FFD700",
      );
      this.state.floatingScores.push(fs);
      this.state.grid.delete(key);
      const particles = createBubbleParticles(
        bubble.x,
        bubble.y,
        "#FFD700",
        12,
      );
      this.state.particles.push(...particles);
      this.callbacks.onScoreUpdate(this.state.score);
      return;
    }

    // Find matching group
    const matchKey = key;
    const colorIndex =
      bubble.type === "rainbow"
        ? this.findDominantColor(bubble.row, bubble.col)
        : bubble.colorIndex;

    const group = findMatchingGroup(this.state.grid, matchKey, colorIndex);

    if (group.size >= 3) {
      // Pop!
      let score = 0;
      for (const k of group) {
        const b = this.state.grid.get(k);
        if (b) {
          const color = getBubbleColor(b);
          const particles = createBubbleParticles(b.x, b.y, color);
          this.state.particles.push(...particles);
          this.state.grid.delete(k);
          score += BASE_POP_SCORE;
        }
      }

      // Apply combo multiplier
      score = Math.round(score * this.state.comboMultiplier);
      this.state.score += score;

      // Update combo
      this.state.comboCount++;
      if (this.state.comboCount > 1) {
        this.state.comboMultiplier = Math.min(
          1 + (this.state.comboCount - 1) * COMBO_MULTIPLIER_INCREMENT,
          MAX_COMBO_MULTIPLIER,
        );
        playCombo(this.state.comboMultiplier);
        if (this.state.comboCount >= 4) {
          this.state.screenShake = true;
          this.callbacks.onScreenShake();
        }
        this.callbacks.onCombo(this.state.comboMultiplier);
      }

      const fs = createFloatingScore(
        bubble.x,
        bubble.y,
        `+${score}`,
        "#FFD700",
      );
      this.state.floatingScores.push(fs);

      playPop(group.size);
      this.callbacks.onScoreUpdate(this.state.score);

      // Drop floating bubbles
      this.dropFloatingBubbles();
    } else {
      // No match - reset combo
      this.state.comboCount = 0;
      this.state.comboMultiplier = 1;
    }
  }

  private findDominantColor(row: number, col: number): BubbleColorIndex {
    // Find most common neighbor color using all 6 hex neighbors
    const neighborKeys = getNeighborKeys(row, col);
    const counts = new Map<number, number>();
    for (const key of neighborKeys) {
      const b = this.state.grid.get(key);
      if (b && b.type !== "stone" && b.type !== "rainbow") {
        counts.set(b.colorIndex, (counts.get(b.colorIndex) ?? 0) + 1);
      }
    }
    if (counts.size === 0) {
      // Fallback: scan the entire grid for any color
      for (const b of this.state.grid.values()) {
        if (b.type !== "stone" && b.type !== "rainbow") {
          return b.colorIndex;
        }
      }
      return 0 as BubbleColorIndex;
    }
    let maxCount = 0;
    let dominantColor: BubbleColorIndex = counts.keys().next()
      .value as BubbleColorIndex;
    for (const [colorIndex, count] of counts) {
      if (count > maxCount) {
        maxCount = count;
        dominantColor = colorIndex as BubbleColorIndex;
      }
    }
    return dominantColor;
  }

  dropFloatingBubbles(): void {
    const floating = findFloatingBubbles(this.state.grid);
    let dropScore = 0;

    for (const key of floating) {
      const bubble = this.state.grid.get(key);
      if (bubble) {
        this.state.grid.delete(key);
        // Add to dropping animation
        this.state.droppingBubbles.push({
          ...bubble,
          vx: (Math.random() - 0.5) * 2,
          dropping: true,
          dropVelocity: -1 + Math.random() * 2,
        });
        dropScore += DROPPED_BUBBLE_SCORE;
      }
    }

    if (dropScore > 0) {
      this.state.score += Math.round(dropScore * this.state.comboMultiplier);
      this.callbacks.onScoreUpdate(this.state.score);
    }
  }

  // ── Power bubble abilities ──────────────────────────────────────────────

  /** 💥 BLAST – destroys all bubbles within a large radius of the grid center */
  activatePowerBlast(): void {
    if (this.state.status !== "playing") return;

    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 3;
    const blastRadius = 140;
    const toDelete: string[] = [];

    for (const [key, bubble] of this.state.grid) {
      const bx = getBubbleX(bubble.col, bubble.row);
      const by = getBubbleY(bubble.row, this.state.gridOffsetY);
      if (Math.hypot(bx - centerX, by - centerY) < blastRadius) {
        toDelete.push(key);
      }
    }

    let score = 0;
    for (const key of toDelete) {
      const b = this.state.grid.get(key);
      if (b) {
        const color = getBubbleColor(b);
        this.state.particles.push(
          ...createBubbleParticles(b.x, b.y, color, 12),
        );
        this.state.grid.delete(key);
        score += BASE_POP_SCORE * 2;
      }
    }

    this.state.score += Math.round(score);
    this.callbacks.onScoreUpdate(this.state.score);
    this.dropFloatingBubbles();
    this.state.screenShake = true;
    this.callbacks.onScreenShake();

    const fs = createFloatingScore(
      centerX,
      centerY - 30,
      `💥 BLAST! +${Math.round(score)}`,
      "#ff6600",
    );
    this.state.floatingScores.push(fs);
    playPop(5);

    // Do NOT trigger level complete from a power ability.
  }

  /** 🌈 COLOR CLEAR – removes all bubbles matching the current bubble's color */
  activatePowerColorClear(): void {
    if (this.state.status !== "playing") return;

    const targetColor = this.state.currentBubble.colorIndex;
    const toDelete: string[] = [];

    for (const [key, bubble] of this.state.grid) {
      if (bubble.colorIndex === targetColor && bubble.type !== "stone") {
        toDelete.push(key);
      }
    }

    let score = 0;
    for (const key of toDelete) {
      const b = this.state.grid.get(key);
      if (b) {
        const color = getBubbleColor(b);
        this.state.particles.push(...createBubbleParticles(b.x, b.y, color, 8));
        this.state.grid.delete(key);
        score += BASE_POP_SCORE * 2;
      }
    }

    this.state.score += Math.round(score);
    this.callbacks.onScoreUpdate(this.state.score);
    this.dropFloatingBubbles();

    const fs = createFloatingScore(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 - 40,
      `🌈 COLOR CLEAR! +${Math.round(score)}`,
      "#ff88ff",
    );
    this.state.floatingScores.push(fs);
    playPop(4);

    // Do NOT trigger level complete from a power ability.
  }

  /** ⚡ LIGHTNING STORM – clears the top 5 rows */
  activatePowerLightning(): void {
    if (this.state.status !== "playing") return;

    const toDelete: string[] = [];
    for (const [key, bubble] of this.state.grid) {
      if (bubble.row <= 4) {
        toDelete.push(key);
      }
    }

    // Only remove the top 5 rows – do NOT drop/remove floating bubbles,
    // so the remaining lower rows stay in place and the level continues.
    let score = 0;
    for (const key of toDelete) {
      const b = this.state.grid.get(key);
      if (b) {
        const color = getBubbleColor(b);
        this.state.particles.push(
          ...createBubbleParticles(b.x, b.y, color, 10),
        );
        this.state.grid.delete(key);
        score += BASE_POP_SCORE * 2;
      }
    }

    this.state.score += Math.round(score);
    this.callbacks.onScoreUpdate(this.state.score);
    this.state.screenShake = true;
    this.callbacks.onScreenShake();

    const fs = createFloatingScore(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 3 - 20,
      `⚡ STORM! +${Math.round(score)}`,
      "#ffff00",
    );
    this.state.floatingScores.push(fs);
    playPop(5);

    // Do NOT trigger level complete from a power ability –
    // level should only end via normal gameplay (all bubbles cleared by shooting).
  }

  private pushRowsDown(): void {
    const newGrid = new Map<string, Bubble>();
    for (const [, bubble] of this.state.grid) {
      const newRow = bubble.row + 1;
      const newY = getBubbleY(newRow, this.state.gridOffsetY);
      const newBubble = { ...bubble, row: newRow, y: newY, dropY: newY };
      newGrid.set(getGridKey(newRow, newBubble.col), newBubble);
    }

    // Add new row at top
    const { numColors } = this.config;
    const colCount = 10; // row 0 is even, so 10 cols
    for (let col = 0; col < colCount; col++) {
      const colorIndex = Math.floor(
        Math.random() * numColors,
      ) as BubbleColorIndex;
      const x = getBubbleX(col, 0);
      const y = getBubbleY(0, this.state.gridOffsetY);
      const bubble = createBubble(0, col, x, y, colorIndex);
      newGrid.set(getGridKey(0, col), bubble);
    }

    this.state.grid = newGrid;
  }

  private checkDangerZone(): void {
    for (const bubble of this.state.grid.values()) {
      const by = getBubbleY(bubble.row, this.state.gridOffsetY);
      if (by > DANGER_ZONE_Y) {
        this.triggerGameOver();
        return;
      }
    }

    // Also check shots
    if (this.state.shotsLeft <= 0 && !this.state.flyingBubble) {
      // Out of shots - game over if there are still bubbles
      if (this.state.grid.size > 0) {
        this.triggerGameOver();
      }
    }
  }

  private triggerLevelComplete(): void {
    this.state.status = "levelComplete";
    cancelAnimationFrame(this.rafId);
    playLevelComplete();

    const stars = this.calculateStars();
    this.callbacks.onLevelComplete(this.state.score, stars);
  }

  private triggerGameOver(): void {
    this.state.status = "gameOver";
    cancelAnimationFrame(this.rafId);
    playGameOver();
    this.callbacks.onGameOver(this.state.score);
  }

  private calculateStars(): number {
    if (this.state.score >= this.targetScores[2]) return 3;
    if (this.state.score >= this.targetScores[1]) return 2;
    if (this.state.score >= this.targetScores[0]) return 1;
    return 1; // always at least 1 for completing
  }

  private updateParticles(): void {
    this.state.particles = this.state.particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1; // gravity
      p.life++;
      p.opacity = 1 - p.life / p.maxLife;
      p.radius *= 0.98;
      return p.life < p.maxLife;
    });
  }

  private updateFloatingScores(): void {
    this.state.floatingScores = this.state.floatingScores.filter((fs) => {
      fs.y += fs.vy;
      fs.opacity -= 0.02;
      return fs.opacity > 0;
    });
  }

  private updateDroppingBubbles(dt: number): void {
    this.state.droppingBubbles = this.state.droppingBubbles.filter((bubble) => {
      bubble.dropVelocity += 15 * dt; // gravity
      bubble.dropY += bubble.dropVelocity;
      bubble.dropX += bubble.vx;
      bubble.opacity = Math.max(0, bubble.opacity - 0.02);
      return bubble.dropY < GAME_HEIGHT + 50 && bubble.opacity > 0;
    });
  }

  render(): void {
    const ctx = this.ctx;
    const { width, height } = this.canvas;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Scale to game dimensions
    const scaleX = width / GAME_WIDTH;
    const scaleY = height / GAME_HEIGHT;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (width - GAME_WIDTH * scale) / 2;
    const offsetY = (height - GAME_HEIGHT * scale) / 2;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Danger zone indicator
    ctx.fillStyle = "rgba(255, 50, 50, 0.1)";
    ctx.fillRect(0, DANGER_ZONE_Y, GAME_WIDTH, GAME_HEIGHT - DANGER_ZONE_Y);
    ctx.strokeStyle = "rgba(255, 50, 50, 0.4)";
    ctx.setLineDash([10, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, DANGER_ZONE_Y);
    ctx.lineTo(GAME_WIDTH, DANGER_ZONE_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw grid bubbles
    for (const bubble of this.state.grid.values()) {
      const bx = getBubbleX(bubble.col, bubble.row);
      const by = getBubbleY(bubble.row, this.state.gridOffsetY);
      const color = getBubbleColor(bubble);
      drawGlossyBubble(
        ctx,
        bx,
        by,
        BUBBLE_RADIUS,
        color,
        bubble.opacity,
        bubble.scale,
        bubble.type,
        bubble.hits,
      );
    }

    // Draw dropping bubbles
    for (const bubble of this.state.droppingBubbles) {
      const color = getBubbleColor(bubble);
      drawGlossyBubble(
        ctx,
        bubble.dropX,
        bubble.dropY,
        BUBBLE_RADIUS,
        color,
        bubble.opacity,
        0.9,
        bubble.type,
      );
    }

    // Draw particles
    for (const p of this.state.particles) {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw trajectory
    this.renderTrajectory(ctx);

    // Draw shooter
    this.renderShooter(ctx);

    // Draw flying bubble
    if (this.state.flyingBubble) {
      const fb = this.state.flyingBubble;
      const color = BUBBLE_COLORS[fb.colorIndex] ?? BUBBLE_COLORS[0];
      drawGlossyBubble(ctx, fb.x, fb.y, BUBBLE_RADIUS, color, 1, 1, fb.type);
    }

    // Draw floating scores
    for (const fs of this.state.floatingScores) {
      ctx.save();
      ctx.globalAlpha = fs.opacity;
      ctx.font = 'bold 18px "Outfit", sans-serif';
      ctx.fillStyle = fs.color;
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth = 3;
      ctx.textAlign = "center";
      ctx.strokeText(fs.text, fs.x, fs.y);
      ctx.fillText(fs.text, fs.x, fs.y);
      ctx.restore();
    }

    ctx.restore();
  }

  private renderShooter(ctx: CanvasRenderingContext2D): void {
    const shooterX = GAME_WIDTH / 2;
    const shooterY = GAME_HEIGHT - 80;
    const angle = this.state.aimAngle;
    const { colorIndex, type } = this.state.currentBubble;

    ctx.save();
    ctx.translate(shooterX, shooterY);

    // Cannon barrel
    ctx.save();
    ctx.rotate(angle + Math.PI / 2);
    const barrelGrad = ctx.createLinearGradient(-8, -35, 8, 35);
    barrelGrad.addColorStop(0, "#888");
    barrelGrad.addColorStop(0.5, "#ccc");
    barrelGrad.addColorStop(1, "#666");
    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(-7, -35, 14, 35, 3);
    ctx.fill();
    ctx.strokeStyle = "#444";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Cannon base
    const baseGrad = ctx.createRadialGradient(-5, -5, 2, 0, 0, 20);
    baseGrad.addColorStop(0, "#aaa");
    baseGrad.addColorStop(1, "#444");
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = baseGrad;
    ctx.fill();
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Current bubble inside shooter
    const color = BUBBLE_COLORS[colorIndex] ?? BUBBLE_COLORS[0];
    drawGlossyBubble(ctx, 0, 0, 16, color, 1, 1, type);

    ctx.restore();
  }

  private renderTrajectory(ctx: CanvasRenderingContext2D): void {
    if (!this.state.isAiming || this.state.flyingBubble) return;

    const shooterX = GAME_WIDTH / 2;
    const shooterY = GAME_HEIGHT - 80;
    const angle = this.state.aimAngle;

    let x = shooterX;
    let y = shooterY;
    let vx = Math.cos(angle);
    let vy = Math.sin(angle);
    let bounces = 0;

    const step = 8;
    const points: { x: number; y: number }[] = [{ x, y }];

    // Simulate trajectory
    for (let i = 0; i < 400; i++) {
      x += vx * step;
      y += vy * step;

      if (x - BUBBLE_RADIUS <= 0) {
        x = BUBBLE_RADIUS;
        vx = Math.abs(vx);
        bounces++;
        playBounce();
      } else if (x + BUBBLE_RADIUS >= GAME_WIDTH) {
        x = GAME_WIDTH - BUBBLE_RADIUS;
        vx = -Math.abs(vx);
        bounces++;
      }

      points.push({ x, y });

      if (bounces > 2) break;
      if (y <= BUBBLE_RADIUS) break;

      // Check grid collision
      let hit = false;
      for (const bubble of this.state.grid.values()) {
        const bx = getBubbleX(bubble.col, bubble.row);
        const by = getBubbleY(bubble.row, this.state.gridOffsetY);
        if (Math.hypot(x - bx, y - by) < BUBBLE_RADIUS * 1.9) {
          hit = true;
          break;
        }
      }
      if (hit) break;
    }

    // Draw dotted line
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();

    // Endpoint dot
    const last = points[points.length - 1];
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
