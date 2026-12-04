import type { MapConfig } from "../config";
import type { MapState, State } from "../state";

import { initMapControlListeners } from "./map-control";
import { initMenuListeners } from "./menu";

export function initListeners(state: State, mapState: MapState, mapConfig: MapConfig): void {
  initMenuListeners();
  initMapControlListeners(state, mapState, mapConfig);
}
