import type { MapConfig } from "../config";
import type { State } from "../state";

import { getRoadValue, normaliseDecrement, normaliseIncrement } from "../utils/utils";
import { ANGLE } from "./spawn";

export function updateCarRoadIndexes(state: State, mapConfig: MapConfig) {
  const cars = state.cars;
  const maxAvenueIndex = state.avenuesX.length - 1;
  const maxStreetIndex = state.streetsY.length - 1;

  for (const car of cars) {
    if (car.turning.isDecisionMade && car.turning.isTurning) {
      continue;
    }

    const avenue = getRoadValue(state.avenuesX, car.avenueIndex);
    const street = getRoadValue(state.streetsY, car.streetIndex);

    switch (car.angle) {
      case ANGLE.east:
        if (hasExitedFromIntersection(car.x, avenue + mapConfig.halfAve, true)) {
          car.avenueIndex = normaliseIncrement(car.avenueIndex, maxAvenueIndex);
        }
        break;
      case ANGLE.north:
        if (hasExitedFromIntersection(car.y, street + mapConfig.halfSt, true)) {
          car.streetIndex = normaliseIncrement(car.streetIndex, maxStreetIndex);
        }
        break;
      case ANGLE.south:
        if (hasExitedFromIntersection(car.y, street - mapConfig.halfSt, false)) {
          car.streetIndex = normaliseDecrement(car.streetIndex);
        }
        break;
      case ANGLE.west:
        if (hasExitedFromIntersection(car.x, avenue - mapConfig.halfAve, false)) {
          car.avenueIndex = normaliseDecrement(car.avenueIndex);
        }
        break;
      default:
        throw new Error(`Invalid Car Angle: ${String(car.angle)}`);
    }
  }
}

/* Has the vehicle left the intersection */
function hasExitedFromIntersection(
  value: number,
  intersectionValue: number,
  isDirectionAscending: boolean
): boolean {
  if (isDirectionAscending) {
    return value > intersectionValue;
  } else {
    return value < intersectionValue;
  }
}
