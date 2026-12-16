import type { Car, State } from "../state";

import { findCarAhead } from "./find-car-ahead";

const BREAKING_DISTANCE = 16;
const MINIMUM_DISTANCE = 2;

export function applyFollowingCarConstraint(state: State, car: Car, minimumDistance = MINIMUM_DISTANCE): number {
  const carAhead = findCarAhead(state.cars, car);
  if (!carAhead) {
    return car.speed;
  }

  const { gap } = carAhead;

  if (gap > BREAKING_DISTANCE) {
    return car.speed;
  }

  if (gap <= minimumDistance) {
    return 0;
  }

  // Proportional braking factor or smooth reduction based on gap ratio
  const distanceRatio = (gap - minimumDistance) / (BREAKING_DISTANCE - minimumDistance);
  return Math.min(car.speed, car.speed * distanceRatio);
}
