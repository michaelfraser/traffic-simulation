import type { ChangeLaneScheduler } from "../cars/car.types";
import type { ChangeLaneTracker } from "../cars/change-lane-tracker";
import type { MapConfig } from "../config";
import type { State } from "../state";

import { updateCarDirections } from "../cars/car-directions";
import { updateCarRoadIndexes } from "../cars/car-road-indexes";
import { stepLaneChanges } from "../cars/change-lane";
import { moveCars } from "../cars/move-cars";
import { removeOutOfBoundsCars } from "../cars/remove-out-of-bounds-cars";
import { spawnCars } from "../cars/spawn";
import { updateTrafficLights } from "./world";

export function stepSimulation(
  state: State,
  mapConfig: MapConfig,
  changeLaneScheduler: ChangeLaneScheduler,
  changeLaneTracker: ChangeLaneTracker
) {
  spawnCars(state, mapConfig);
  state.carsById = new Map(state.cars.map((c) => [c.id, c]));
  updateTrafficLights(state);
  moveCars(state, mapConfig);
  stepLaneChanges(state, changeLaneScheduler, changeLaneTracker);
  removeOutOfBoundsCars(state, mapConfig);
  updateCarDirections(state, mapConfig, changeLaneScheduler);
  updateCarRoadIndexes(state, mapConfig);
}
