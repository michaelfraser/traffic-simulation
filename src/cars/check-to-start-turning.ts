import type { MapConfig } from "../config";
import type { Car, State } from "../state";

import { getStopLinePosition } from "../intersection/calculate-speed-at-traffic-light";
import { assertTurningDirection, isOnAvenue } from "../utils/utils";
import { ANGLE } from "./spawn";

export function checkToStartTurning(state: State, mapConfig: MapConfig, car: Car): void {
  if (!car.turning.isDecisionMade) {
    return;
  }

  if (!assertTurningDirection(car.turning.direction)) {
    return;
  }

  // If the car is already in the intersection, we don't need to check again
  // and it will be updated when it exits the intersection

  if (car.turning.isTurning) {
    return;
  }

  const onAvenue = isOnAvenue(car.angle);
  const isPositiveDirection = onAvenue ? car.angle === ANGLE.north : car.angle === ANGLE.east;

  const stopLinePos = getStopLinePosition(state, car);

  const axisPosition = onAvenue ? car.y : car.x;

  const hasReachedStopLine = isPositiveDirection
    ? axisPosition + 4 >= stopLinePos
    : axisPosition - 4 <= stopLinePos;

  if (hasReachedStopLine) {
    car.turning.isTurning = true;
  }
}
