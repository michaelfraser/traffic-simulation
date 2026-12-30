import type { MapConfig } from "./config";
import type { MapState, State } from "./state";

import { createChangeLaneScheduler } from "./cars/change-lane-scheduler";
import { ChangeLaneTracker } from "./cars/change-lane-tracker";
import { getSeedCars } from "./cars/seed";
import { mapConfig } from "./config";
import { installDebugTools } from "./debug";
import { renderFrame } from "./draw/draw";
import { initListeners } from "./listeners/listeners";
import { stopAnimation } from "./listeners/menu";
import { initialiseMapState, state } from "./state";
import { seedRandom } from "./utils/random";
import { setupCanvas } from "./world/controls";
import { stepSimulation } from "./world/simulation";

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

const MAX_FRAMES = 10000;
const TARGET_FPS = 60; // Adjust for debugging (e.g., 1, 5, 15)
const MAX_ELAPSED_MS = 250;
const SPEED = 1; // 0.5 = half speed, 2 = double

const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;
export const changeLaneScheduler = createChangeLaneScheduler();
export const changeLaneTracker = new ChangeLaneTracker();

let unspentMs = 0;
let lastFrameTime: null | number = null; // replaces lastStepTime

let activeState: null | State = null;
let activeMapState: MapState | null = null;
let activeMapConfig: MapConfig | null = null;
let activeFrameCap: null | number = MAX_FRAMES;
let isAnimationPaused = false;

function isFrameCapReached() {
  return activeFrameCap !== null && frameCount >= activeFrameCap;
}

function resumeSimulation(runIndefinitely = false) {
  if (!activeState || !activeMapState || !activeMapConfig) return;

  activeFrameCap = runIndefinitely ? null : frameCount + MAX_FRAMES;
  isAnimationPaused = false;

  resumeStoredAnimation();
}

function showResumeModal(message: string) {
  const modal = document.getElementById("resume-modal");
  const msgEl = document.getElementById("modal-message");
  const resumeBtn = document.getElementById("btn-resume");

  if (!modal || !msgEl || !(resumeBtn instanceof HTMLButtonElement)) {
    console.error("Resume modal elements not found.");
    return;
  }

  msgEl.textContent = message;
  modal.classList.remove("hidden");

  resumeBtn.onclick = () => {
    modal.classList.add("hidden");
    resumeSimulation(false);
  };
}

function stepFrame(
  state: State,
  mapState: MapState,
  mapConfig: MapConfig,
  now: number = performance.now()
) {
  const elapsedMs =
    lastFrameTime === null ? 0 : Math.min(Math.max(now - lastFrameTime, 0), MAX_ELAPSED_MS);
  lastFrameTime = now;
  unspentMs += elapsedMs * SPEED;

  while (unspentMs >= FRAME_INTERVAL_MS && !isFrameCapReached()) {
    stepSimulation(state, mapConfig, changeLaneScheduler, changeLaneTracker);
    frameCount++;
    unspentMs -= FRAME_INTERVAL_MS;
  }

  renderFrame(state, mapState, mapConfig);

  if (isFrameCapReached()) {
    if (!isAnimationPaused) {
      isAnimationPaused = true;
      stopAnimation();
    }
    showResumeModal(`Simulation paused at frame ${String(frameCount)}.`);
    return;
  }

  animationFrameId = requestAnimationFrame((timestamp) => {
    stepFrame(state, mapState, mapConfig, timestamp);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("grid-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Canvas element not found or is not a valid HTMLCanvasElement.");
  }

  const mapState = initialiseMapState(canvas);

  initListeners(state, mapState, mapConfig);
  setupCanvas(state, mapState, mapConfig);
  state.cars = getSeedCars(state);

  if (import.meta.env.DEV) {
    installDebugTools({ changeLaneScheduler, changeLaneTracker, frameCount, mapConfig, mapState, state });
  }

  try {
    startAnimation(state, mapState, mapConfig);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    console.error(message);
  }
});

console.clear();

const seedFromUrl = new URLSearchParams(window.location.search).get("seed");
const seed = seedFromUrl ? Number(seedFromUrl) : Date.now() >>> 0;

seedRandom(seed);
console.log(`Simulation seed: ${String(seed)}`);
