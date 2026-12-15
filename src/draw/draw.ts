import type { MapConfig } from "../config";
import type { MapState, State } from "../state";

import { renderCars } from "./cars";
import { renderGrid } from "./grid";
import { renderTrafficLightBulbs } from "./traffic-light-bulbs";
import { renderTrafficLights } from "./traffic-lights";

let cacheMapCanvas: CanvasImageSource | null = null;

interface CrosshairOptions {
  color?: string;
  gap?: number;
  lineWidth?: number;
  size?: number;
}

export function cacheStaticMap(state: State, mapState: MapState, mapConfig: MapConfig): void {
  cacheMapCanvas = document.createElement("canvas");
  cacheMapCanvas.width = mapConfig.worldWidth;
  cacheMapCanvas.height = mapConfig.worldHeight;

  const staticCtx = cacheMapCanvas.getContext("2d");
  const originalCtx = mapState.ctx;

  if (staticCtx) {
    mapState.ctx = staticCtx;
  }

  renderGrid(state, mapState, mapConfig);
  renderTrafficLights(state, mapState, mapConfig);

  mapState.ctx = originalCtx;
}

export function renderCrosshair(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  options: CrosshairOptions = {}
): void {
  const { color = "#ffffff", gap = 4, lineWidth = 1.5, size = 12 } = options;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();

  // Left arm
  ctx.moveTo(x - size, y);
  ctx.lineTo(x - gap, y);

  // Right arm
  ctx.moveTo(x + gap, y);
  ctx.lineTo(x + size, y);

  // Top arm
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y - gap);

  // Bottom arm
  ctx.moveTo(x, y + gap);
  ctx.lineTo(x, y + size);

  ctx.stroke();
  ctx.restore();
}

export function renderFrame(state: State, mapState: MapState, mapConfig: MapConfig): void {
  const ctx = mapState.ctx;

  ctx.clearRect(0, 0, mapState.canvas.width, mapState.canvas.height);
  ctx.save();
  ctx.translate(0, mapState.canvas.height);

  const zoom = mapState.scale || 1; // Make sure scale isn't undefined or 0
  ctx.scale(zoom, -zoom);
  ctx.translate(mapState.panX, mapState.panY);

  if (!cacheMapCanvas) {
    cacheStaticMap(state, mapState, mapConfig);
  }
  if (cacheMapCanvas) {
    ctx.drawImage(cacheMapCanvas, 0, 0);
  }

  renderTrafficLightBulbs(state, mapState, mapConfig);
  renderCars(state, mapState);

  // renderCrosshair(mapState.ctx, 65.5, 234 );

  ctx.restore();
}
