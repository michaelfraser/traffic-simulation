import type { MapConfig } from "../config";
import type { MapState, State } from "../state";

import { renderFrame } from "../draw/draw";
import { resetView, setupCanvas } from "../world/controls";

let isDragging = false;
let startX = 0;
let startY = 0;

export function consoleZoomIn(state: State, mapState: MapState, mapConfig: MapConfig, scale = 4) {
  mapState.scale = scale;
  renderFrame(state, mapState, mapConfig);
}

export function initMapControlListeners(
  state: State,
  mapState: MapState,
  mapConfig: MapConfig
): void {
  const controlsBtn = document.getElementById("btn-controls-toggle");
  const controlsIcon = document.getElementById("controls-icon");
  const dropdown = document.getElementById("controls-dropdown");

  const STORAGE_KEY_CONTROLS_HIDDEN = "is_controls_hidden";
  const isHidden = localStorage.getItem(STORAGE_KEY_CONTROLS_HIDDEN) === "true";

  if (!controlsBtn || !controlsIcon || !dropdown) {
    throw new Error("Map control elements not found");
  }

  const closeControls = () => {
    dropdown.classList.add("hidden");
    controlsBtn.setAttribute("aria-expanded", "false");
    controlsIcon.classList.remove("fa-xmark");
    controlsIcon.classList.add("fa-sliders");
    localStorage.setItem(STORAGE_KEY_CONTROLS_HIDDEN, "true");
  };

  if (isHidden) {
    closeControls();
  } else {
    dropdown.classList.remove("hidden");
    controlsBtn.setAttribute("aria-expanded", "true");
    controlsIcon.classList.add("fa-xmark");
    controlsIcon.classList.remove("fa-sliders");
    localStorage.setItem(STORAGE_KEY_CONTROLS_HIDDEN, "false");
  }

  controlsBtn.addEventListener("click", (e) => {
    e.stopPropagation();

    const willBeVisible = !dropdown.classList.contains("hidden");

    dropdown.classList.toggle("hidden");
    controlsIcon.classList.toggle("fa-sliders", willBeVisible);
    controlsIcon.classList.toggle("fa-xmark", !willBeVisible);
    controlsBtn.setAttribute("aria-expanded", willBeVisible ? "true" : "false");

    localStorage.setItem(STORAGE_KEY_CONTROLS_HIDDEN, String(willBeVisible));
  });

  document.addEventListener("click", (e) => {
    if (
      !(e.target instanceof Node) ||
      (!dropdown.contains(e.target) && !controlsBtn.contains(e.target))
    ) {
      closeControls();
    }
  });

  mapState.canvas.style.touchAction = "none";

  window.addEventListener("resize", () => {
    setupCanvas(state, mapState, mapConfig);
  });

  mapState.canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;

    mapState.canvas.setPointerCapture(e.pointerId);
  });

  mapState.canvas.addEventListener("pointermove", (e) => {
    if (!isDragging) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    startX = e.clientX;
    startY = e.clientY;

    const rect = mapState.canvas.getBoundingClientRect();
    const dpr = rect.width > 0 ? mapState.canvas.width / rect.width : 1;
    const zoom = mapState.scale || 1;

    mapState.panX += (dx * dpr) / zoom;
    mapState.panY -= (dy * dpr) / zoom;

    clampPan(mapState, mapConfig);

    renderFrame(state, mapState, mapConfig);
  });

  const stopDragging = (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    if (mapState.canvas.hasPointerCapture(e.pointerId)) {
      mapState.canvas.releasePointerCapture(e.pointerId);
    }
  };

  mapState.canvas.addEventListener("pointerup", stopDragging);
  mapState.canvas.addEventListener("pointercancel", stopDragging);

  mapState.canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      const newScale = Math.min(Math.max(0.4, mapState.scale * zoomFactor), 4);

      const mouseX = e.clientX;
      const mouseY = e.clientY;

      mapState.panX = mouseX - (mouseX - mapState.panX) * (newScale / mapState.scale);
      mapState.panY = mouseY - (mouseY - mapState.panY) * (newScale / mapState.scale);
      mapState.scale = newScale || 1;

      renderFrame(state, mapState, mapConfig);
    },
    { passive: false }
  );

  // UI Buttons
  const zoomInBtn = document.getElementById("btn-zoom-in");
  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => { zoomIn(state, mapState, mapConfig); }
    );
  }

  const zoomOutBtn = document.getElementById("btn-zoom-out");
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      mapState.scale = Math.max(0.4, mapState.scale / 1.2);
      renderFrame(state, mapState, mapConfig);
    });
  }

  const resetViewBtn = document.getElementById("btn-reset-view");
  if (resetViewBtn) {
    resetViewBtn.addEventListener("click", () => {
      resetView(state, mapState, mapConfig);
    });
  }
}

export function zoomIn(state: State, mapState: MapState, mapConfig: MapConfig ) {
  mapState.scale = Math.min(4, mapState.scale * 1.2);
  renderFrame(state, mapState, mapConfig);
}


function clampPan(mapState: MapState, mapConfig: MapConfig): void {
  const zoom = mapState.scale || 1;
  const viewWidthInWorld = mapState.canvas.width / zoom;
  const viewHeightInWorld = mapState.canvas.height / zoom;

  const minWorldX = 0;
  const minWorldY = 0;
  const maxWorldX = mapConfig.worldWidth;
  const maxWorldY = mapConfig.worldHeight;

  // Keep part of the map inside the view port
  const minPanX = -(maxWorldX - Math.min(viewWidthInWorld, maxWorldX - minWorldX) * 0.75);
  const maxPanX = -(minWorldX - Math.min(viewWidthInWorld, maxWorldX - minWorldX) * 0.75);

  const minPanY = -(maxWorldY - Math.min(viewHeightInWorld, maxWorldY - minWorldY) * 0.5);
  const maxPanY = -(minWorldY - Math.min(viewHeightInWorld, maxWorldY - minWorldY) * 0.5);

  mapState.panX = Math.min(Math.max(mapState.panX, minPanX), maxPanX);
  mapState.panY = Math.min(Math.max(mapState.panY, minPanY), maxPanY);
}
