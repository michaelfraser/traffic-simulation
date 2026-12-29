import type { Heading } from "../cars/spawn";
import type { AxisPosition, Car, Intersection, State } from "../state";

import { IntersectionNotFoundError } from "../errors/errors";
import { getIntersectionA, isOnAvenue } from "../utils/utils";
import { mustWaitForIntersection } from "./must-wait-for-intersection";
import { applyStopLineConstraint } from "./stop-line-constraint";

export function calculateSpeedAtIntersection(state: State, car: Car): number {
  const onAvenue = isOnAvenue(car.angle);
  const intersection = getIntersectionA(state, car);
  const isGreen = onAvenue === intersection.isAvenueGreen;
  // call every frame, even on red, so that claims are released
  const mustWait = mustWaitForIntersection(state, intersection, car, isGreen);

  if (!isGreen) {
    return applyStopLineConstraint(car, onAvenue, getStopLine(intersection, car.angle));
  }

  return mustWait ? 0 : car.speed;
}

export function getStopLine(intersection: Intersection, heading: Heading): number {
  const stopLine = intersection.stopLine[heading];

  if (!stopLine) {
    throw new Error(`Stop line not found for angle ${String(heading)}`);
  }

  return stopLine.position;
}

export function getStopLinePosition(state: State, car: Car): number {
  const intersection = state.intersections[car.avenueIndex]?.[car.streetIndex];

  if (!intersection) {
    throw new IntersectionNotFoundError(car.avenueIndex, car.streetIndex);
  }

  return getStopLine(intersection, car.angle);
}
