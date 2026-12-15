import type { MapConfig } from "../config";
import type { Car, State } from "../state";

import { IntersectionNotFoundError } from "../errors/errors";
import { isIntersectionExitGridLocked } from "../intersection/is-exit-grid-locked";
import { applyStopLineConstraint } from "../intersection/stop-line-constraint";
import { isOnAvenue } from "../utils/utils";
import { getUpcomingTrafficLightInfo } from "../world/upcoming-traffic-light";

export function calculateSpeedAtTrafficLight(state: State, mapConfig: MapConfig, car: Car): number {
  const info = getUpcomingTrafficLightInfo(state, car);
  const onAvenue = isOnAvenue(car.angle);
  const isGreen = onAvenue ? info.isAvenueGreen : !info.isAvenueGreen;

  if (isGreen) {
    // TODO update to include turning
    return isIntersectionExitGridLocked(state, car) ? 0 : car.speed;
  }

  const stopLinePosition = getStopLinePosition(state, car);

  return applyStopLineConstraint(car, onAvenue, stopLinePosition);
}

export function getStopLinePosition(state: State, car: Car): number {
  const intersection = state.intersections[car.avenueIndex]?.[car.streetIndex];

  if (!intersection) {
    throw new IntersectionNotFoundError(car.avenueIndex, car.streetIndex);
  }

  const stopLine = intersection.stopLine[car.angle];

  if (!stopLine) {
    throw new Error(`Stop line not found for angle ${String(car.angle)}`);
  }

  return stopLine.position;
}
