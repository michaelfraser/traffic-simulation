import type { MapConfig } from "./config";
import type { MapState, State } from "./state";

import { updateCarDirections } from "./cars/car-directions";
import { updateCarRoadIndexes } from "./cars/car-road-indexes";
import { stepLaneChanges } from "./cars/change-lane";
import { createChangeLaneScheduler } from "./cars/change-lane-scheduler";
import { ChangeLaneTracker } from "./cars/change-lane-tracker";
import { moveCars } from "./cars/move-cars";
import { removeOutOfBoundsCars } from "./cars/remove-out-of-bounds-cars";
import { getSeedCars } from "./cars/seed";
import { spawnCars } from "./cars/spawn";
import { mapConfig } from "./config";
import { installDebugTools } from "./debug";
import { renderFrame } from "./draw/draw";
import { initListeners } from "./listeners/listeners";
import { stopAnimation } from "./listeners/menu";
import { initialiseMapState, state } from "./state";
import { setupCanvas } from "./world/controls";
import { updateTrafficLights } from "./world/world";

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
const TARGET_FPS = 1000; // Adjust for debugging (e.g., 1, 5, 15)
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;
const changeLaneScheduler = createChangeLaneScheduler();
const changeLaneTracker = new ChangeLaneTracker();

let activeState: null | State = null;
let activeMapState: MapState | null = null;
let activeMapConfig: MapConfig | null = null;
let lastStepTime = 0;
let generateSeedCars = true;
let activeFrameCap: null | number = MAX_FRAMES;
let isAnimationPaused = false;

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
  if (activeFrameCap !== null && frameCount >= activeFrameCap) {
    if (!isAnimationPaused) {
      isAnimationPaused = true;
      stopAnimation();
    }
    showResumeModal(`Simulation paused at frame ${String(frameCount)}.`);
    return;
  }

  if (now - lastStepTime >= FRAME_INTERVAL_MS) {
    lastStepTime = now - ((now - lastStepTime) % FRAME_INTERVAL_MS);

    renderFrame(state, mapState, mapConfig);
    if (generateSeedCars) {
      state.cars = getSeedCars();
      generateSeedCars = false;
    }
    spawnCars(state, mapConfig);
    updateTrafficLights(state);
    state.carsById = new Map(state.cars.map((c) => [c.id, c]));
    moveCars(state, mapConfig);
    stepLaneChanges(state, changeLaneScheduler, changeLaneTracker);
    removeOutOfBoundsCars(state, mapConfig);
    updateCarDirections(state, mapConfig, changeLaneScheduler);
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

  if (import.meta.env.DEV) {
    installDebugTools({ changeLaneScheduler, changeLaneTracker, mapConfig, mapState, state });
  }

  try {
    startAnimation(state, mapState, mapConfig);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    console.error(message);
  }
});
