import type { MapConfig } from "../config";
import type { Car, State } from "../state";

import { ANGLE } from "../cars/spawn";
import { isIntersectionExitGridLocked } from "../intersection/is-exit-grid-locked";
import { applyStopLineConstraint } from "../intersection/stop-line-constraint";
import { isOnAvenue, isTravellingEast } from "../utils/utils";
import { getUpcomingTrafficLightInfo } from "../world/upcoming-traffic-light";

export function calculateSpeedAtTrafficLight(state: State, mapConfig: MapConfig, car: Car): number {
  const info = getUpcomingTrafficLightInfo(state, car);
  const onAvenue = isOnAvenue(car.angle);
  const isGreen = onAvenue ? info.isAvenueGreen : !info.isAvenueGreen;
  const isPositiveDirection = onAvenue ? car.angle === ANGLE.north : isTravellingEast(info.streetIndex);

  const stopLinePos = getStopLinePos(
    onAvenue ? state.streetsY : state.avenuesX,
    onAvenue ? info.streetIndex : info.avenueIndex,
    isPositiveDirection,
    onAvenue ? mapConfig.halfSt : mapConfig.halfAve
  );
  
  if (isGreen) {
    // TODO update to include turning
    return isIntersectionExitGridLocked(state, car) ? 0 : car.speed;
  }  

  return applyStopLineConstraint(car, onAvenue, stopLinePos);
}

// TODO move to utils
export function getStopLinePos(
  roads: Float32Array,
  roadIndex: number,
  isPositiveDirection: boolean,
  halfRoadWidth: number
): number {
  const road = roads[roadIndex];

  const msg = `Invalid Road Index [${roadIndex.toString()}], isPositiveDirection: ${isPositiveDirection.toString()}`;
  if (!road) throw new Error(msg);

  return isPositiveDirection ? road - halfRoadWidth : road + halfRoadWidth;
}
