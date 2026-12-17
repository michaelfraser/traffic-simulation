import type { MapConfig } from "./config";
import type { MapState, State } from "./state";

import { updateCarDirections } from "./cars/car-directions";
import { updateCarRoadIndexes } from "./cars/car-road-indexes";
import { moveCars } from "./cars/move-cars";
import { removeOutOfBoundsCars } from "./cars/remove-out-of-bounds-cars";
import { getSeedCars } from "./cars/seed";
import { spawnCars } from "./cars/spawn";
import { mapConfig } from "./config";
import { renderFrame } from "./draw/draw";
import { initListeners } from "./listeners/listeners";
import { consoleZoomIn, zoomIn } from "./listeners/map-control";
import { toggleAnimation } from "./listeners/menu";
import { initialiseMapState, state } from "./state";
import { setupCanvas } from "./world/controls";
import { updateTrafficLights } from "./world/world";

declare global {
  interface Window {
    state: typeof state;
    toggleAnimation: () => void;
    zoomIn: (scale: number) => void;
  }
}

window.toggleAnimation = toggleAnimation;

export function resetFrameCount() {
  frameCount = 0;
}

export function resumeStoredAnimation() {
  if (animationFrameId !== null) return;
  if (!activeState || !activeMapState || !activeMapConfig) return;

  stepFrame(activeState, activeMapState, activeMapConfig);
}

export function setAnimationFrameId(id: null | number) {
  animationFrameId = id;
}

export function startAnimation(state: State, mapState: MapState, mapConfig: MapConfig) {
  if (animationFrameId !== null) return;

  activeState = state;
  activeMapState = mapState;
  activeMapConfig = mapConfig;

  stepFrame(state, mapState, mapConfig);
}

export let animationFrameId: null | number = null;
export let frameCount = 0;

const MAX_FRAMES: null | number = null;
const TARGET_FPS = 1000 // Adjust for debugging (e.g., 1, 5, 15)
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;

let activeState: null | State = null;
let activeMapState: MapState | null = null;
let activeMapConfig: MapConfig | null = null;
let lastStepTime = 0;

function stepFrame(state: State, mapState: MapState, mapConfig: MapConfig, now: number = performance.now()) {
  if (MAX_FRAMES && frameCount >= MAX_FRAMES) {
    console.log(`Simulation stopped after ${String(MAX_FRAMES)} frames.`);
    animationFrameId = null;
    return;
  }

  if (now - lastStepTime >= FRAME_INTERVAL_MS) {
    lastStepTime = now - ((now - lastStepTime) % FRAME_INTERVAL_MS);

    renderFrame(state, mapState, mapConfig);
    spawnCars(state, mapConfig);
    updateTrafficLights(state);
    moveCars(state, mapConfig);
    removeOutOfBoundsCars(state, mapConfig);
    updateCarDirections(state, mapConfig);
    updateCarRoadIndexes(state, mapConfig);

    frameCount++;
  }

  animationFrameId = requestAnimationFrame((timestamp) => {
    stepFrame(state, mapState, mapConfig, timestamp);
  });
}

console.clear();

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("grid-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Canvas element not found or is not a valid HTMLCanvasElement.");
  }

  const mapState = initialiseMapState(canvas);

  initListeners(state, mapState, mapConfig);
  setupCanvas(state, mapState, mapConfig);

  state.cars = getSeedCars();

  if (import.meta.env.DEV) {
    window.state = state;
    window.zoomIn = (scale: number) => {
      consoleZoomIn(state, mapState, mapConfig, scale);
    };
  }

  try {
    startAnimation(state, mapState, mapConfig);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    console.error(message);
  }
});
