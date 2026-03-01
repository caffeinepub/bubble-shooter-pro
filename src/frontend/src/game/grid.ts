import {
  type Bubble,
  type BubbleType,
  canMatch,
  createBubble,
} from "./bubbles";
import {
  BUBBLE_DIAMETER,
  BUBBLE_RADIUS,
  GAME_WIDTH,
  HEX_ROW_HEIGHT,
} from "./constants";
import type { BubbleColorIndex } from "./constants";

// Hexagonal grid math

export function getBubbleX(col: number, row: number): number {
  const colCount = row % 2 === 0 ? 10 : 11;
  const totalWidth = colCount * BUBBLE_DIAMETER;
  const startX = (GAME_WIDTH - totalWidth) / 2 + BUBBLE_RADIUS;
  return startX + col * BUBBLE_DIAMETER;
}

export function getBubbleY(row: number, gridOffsetY = 0): number {
  return BUBBLE_RADIUS + row * HEX_ROW_HEIGHT + gridOffsetY;
}

export function getGridKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function getNeighborKeys(row: number, col: number): string[] {
  const isOddRow = row % 2 === 1;
  // Hexagonal neighbors
  const neighbors: [number, number][] = isOddRow
    ? [
        [row - 1, col], // top-left
        [row - 1, col + 1], // top-right
        [row, col - 1], // left
        [row, col + 1], // right
        [row + 1, col], // bottom-left
        [row + 1, col + 1], // bottom-right
      ]
    : [
        [row - 1, col - 1], // top-left
        [row - 1, col], // top-right
        [row, col - 1], // left
        [row, col + 1], // right
        [row + 1, col - 1], // bottom-left
        [row + 1, col], // bottom-right
      ];

  return neighbors.map(([r, c]) => getGridKey(r, c));
}

export function snapToGrid(
  x: number,
  y: number,
  gridOffsetY: number,
  grid: Map<string, Bubble>,
): { row: number; col: number } | null {
  // Find the approximate row
  const row = Math.round((y - BUBBLE_RADIUS - gridOffsetY) / HEX_ROW_HEIGHT);
  if (row < 0) return null;

  const colCount = row % 2 === 0 ? 10 : 11;
  const totalWidth = colCount * BUBBLE_DIAMETER;
  const startX = (GAME_WIDTH - totalWidth) / 2 + BUBBLE_RADIUS;
  const col = Math.round((x - startX) / BUBBLE_DIAMETER);

  // Clamp to valid range
  const clampedRow = Math.max(0, row);
  const clampedCol = Math.max(0, Math.min(colCount - 1, col));

  // Find the nearest empty cell around the impact point
  const candidates: { row: number; col: number; dist: number }[] = [];

  for (let dr = -1; dr <= 1; dr++) {
    const r = clampedRow + dr;
    if (r < 0) continue;
    const cc = r % 2 === 0 ? 10 : 11;
    for (let dc = -1; dc <= 1; dc++) {
      const c = clampedCol + dc;
      if (c < 0 || c >= cc) continue;
      const key = getGridKey(r, c);
      if (!grid.has(key)) {
        const bx = getBubbleX(c, r);
        const by = getBubbleY(r, gridOffsetY);
        const dist = Math.hypot(bx - x, by - y);
        candidates.push({ row: r, col: c, dist });
      }
    }
  }

  if (candidates.length === 0) {
    // Try just the direct position
    const key = getGridKey(clampedRow, clampedCol);
    if (!grid.has(key)) {
      return { row: clampedRow, col: clampedCol };
    }
    return null;
  }

  candidates.sort((a, b) => a.dist - b.dist);
  return candidates[0];
}

export function findMatchingGroup(
  grid: Map<string, Bubble>,
  startKey: string,
  colorIndex: BubbleColorIndex,
): Set<string> {
  const visited = new Set<string>();
  const toVisit = [startKey];

  while (toVisit.length > 0) {
    const key = toVisit.pop()!;
    if (visited.has(key)) continue;

    const bubble = grid.get(key);
    if (!bubble) continue;

    // stone never matches
    if (bubble.type === "stone") continue;
    // rainbow matches everything; normal bubbles must match the target color
    if (bubble.type !== "rainbow" && bubble.colorIndex !== colorIndex) continue;

    visited.add(key);

    const [row, col] = key.split(",").map(Number);
    const neighbors = getNeighborKeys(row, col);
    for (const nKey of neighbors) {
      if (!visited.has(nKey) && grid.has(nKey)) {
        const nBubble = grid.get(nKey);
        if (!nBubble) continue;
        if (nBubble.type === "stone") continue;
        // Add neighbor if: it matches colorIndex, OR it's rainbow, OR current bubble is rainbow
        if (
          nBubble.colorIndex === colorIndex ||
          nBubble.type === "rainbow" ||
          bubble.type === "rainbow"
        ) {
          toVisit.push(nKey);
        }
      }
    }
  }

  return visited;
}

export function findFloatingBubbles(grid: Map<string, Bubble>): Set<string> {
  // BFS from all top-row bubbles
  const connected = new Set<string>();
  const queue: string[] = [];

  // Find all top row bubbles (row 0)
  for (const key of grid.keys()) {
    const [row] = key.split(",").map(Number);
    if (row === 0) {
      connected.add(key);
      queue.push(key);
    }
  }

  while (queue.length > 0) {
    const key = queue.shift()!;
    const [row, col] = key.split(",").map(Number);
    const neighbors = getNeighborKeys(row, col);
    for (const nKey of neighbors) {
      if (!connected.has(nKey) && grid.has(nKey)) {
        connected.add(nKey);
        queue.push(nKey);
      }
    }
  }

  // Any bubble not in connected set is floating
  const floating = new Set<string>();
  for (const key of grid.keys()) {
    if (!connected.has(key)) {
      floating.add(key);
    }
  }

  return floating;
}

export function getBombTargets(
  grid: Map<string, Bubble>,
  row: number,
  col: number,
): string[] {
  // Bomb pops all 6 direct neighbors
  return getNeighborKeys(row, col).filter((key) => grid.has(key));
}

export function getLightningTargets(
  grid: Map<string, Bubble>,
  row: number,
): string[] {
  // Lightning clears entire row
  const targets: string[] = [];
  for (const key of grid.keys()) {
    const [r] = key.split(",").map(Number);
    if (r === row) targets.push(key);
  }
  return targets;
}

export function generateRow(
  rowIndex: number,
  numColors: number,
  specialFreq: number,
  gridOffsetY = 0,
): Bubble[] {
  const colCount = rowIndex % 2 === 0 ? 10 : 11;
  const bubbles: Bubble[] = [];

  for (let col = 0; col < colCount; col++) {
    const colorIndex = Math.floor(
      Math.random() * numColors,
    ) as BubbleColorIndex;
    let type: BubbleType = "normal";

    // Random special bubble based on frequency
    const rand = Math.random() * 100;
    if (rand < specialFreq * 0.2) {
      const specials: BubbleType[] = [
        "bomb",
        "rainbow",
        "stone",
        "lightning",
        "target",
      ];
      type = specials[Math.floor(Math.random() * specials.length)];
    }

    const x = getBubbleX(col, rowIndex);
    const y = getBubbleY(rowIndex, gridOffsetY);
    bubbles.push(createBubble(rowIndex, col, x, y, colorIndex, type));
  }

  return bubbles;
}

export function generateInitialGrid(
  numRows: number,
  numColors: number,
  specialFreq: number,
): Map<string, Bubble> {
  const grid = new Map<string, Bubble>();

  for (let row = 0; row < numRows; row++) {
    const rowBubbles = generateRow(row, numColors, specialFreq);
    for (const bubble of rowBubbles) {
      grid.set(getGridKey(bubble.row, bubble.col), bubble);
    }
  }

  return grid;
}

export function shiftGridDown(
  grid: Map<string, Bubble>,
  numColors: number,
  specialFreq: number,
): Map<string, Bubble> {
  const newGrid = new Map<string, Bubble>();

  // Move all existing bubbles down by 1 row
  for (const [, bubble] of grid) {
    const newRow = bubble.row + 1;
    const newY = getBubbleY(newRow);
    const newBubble = { ...bubble, row: newRow, y: newY, dropY: newY };
    newGrid.set(getGridKey(newRow, newBubble.col), newBubble);
  }

  // Add new row at top (row 0)
  const newRow = generateRow(0, numColors, specialFreq);
  for (const bubble of newRow) {
    newGrid.set(getGridKey(0, bubble.col), bubble);
  }

  return newGrid;
}
