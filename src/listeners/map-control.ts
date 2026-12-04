import type { MapConfig } from "../config";
import type { MapState, State } from "../state";

import { renderFrame } from "../draw/draw";
import { resetView, setupCanvas } from "../world/controls";

let isDragging = false;
let startX = 0;
let startY = 0;

export function initMapControlListeners(
  state: State,
  mapState: MapState,
  mapConfig: MapConfig
): void {
  const hideControlsBtn = document.getElementById("btn-hide-controls");
  const showControlsBtn = document.getElementById("btn-show-controls");
  const bottomRightPanel = document.getElementById("bottom-right-panel");
  const STORAGE_KEY_CONTROLS_HIDDEN = "is_controls_hidden";
  const isHidden = localStorage.getItem(STORAGE_KEY_CONTROLS_HIDDEN) === "true";

  if (!hideControlsBtn || !showControlsBtn || !bottomRightPanel) {
    throw new Error("Map control elements not found");
  }

  bottomRightPanel.classList.toggle("hidden", isHidden);
  showControlsBtn.classList.toggle("hidden", !isHidden);

  hideControlsBtn.addEventListener("click", () => {
    bottomRightPanel.classList.add("hidden");
    showControlsBtn.classList.remove("hidden");
    localStorage.setItem(STORAGE_KEY_CONTROLS_HIDDEN, "true");
  });

  showControlsBtn.addEventListener("click", () => {
    bottomRightPanel.classList.remove("hidden");
    showControlsBtn.classList.add("hidden");
    localStorage.setItem(STORAGE_KEY_CONTROLS_HIDDEN, "false");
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
    zoomInBtn.addEventListener("click", () => {
      mapState.scale = Math.min(4, mapState.scale * 1.2);
      renderFrame(state, mapState, mapConfig);
    });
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
