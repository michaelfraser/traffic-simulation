import type { MapConfig } from "./config";
import type { MapState, State } from "./state";

import { consoleZoomIn } from "./listeners/map-control";
import { toggleAnimation } from "./listeners/menu";

export interface WindowDebugContext {
  mapConfig: MapConfig;
  mapState: MapState;
  state: State;
}

declare global {
  interface Window {
    state: State;
    toggleAnimation: () => void;
    zoomIn: (scale: number) => void;
  }
}

export function installDebugTools({
  mapConfig,
  mapState,
  state,
}: WindowDebugContext): void {
  if (!import.meta.env.DEV) {
    return;
  }
  console.log('Installling debug tools');

  window.state = state;
  window.toggleAnimation = toggleAnimation;
  window.zoomIn = (scale: number) => {
    consoleZoomIn(state, mapState, mapConfig, scale);
  };
}