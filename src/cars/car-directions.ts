import type { Car, State } from "../state";

import { IntersectionNotFoundError } from "../errors/errors";
import { TurningDirection } from "../state";
import { isOnAvenue } from "../utils/utils";
import { ANGLE } from "./spawn";

// decide if the car is turning at the next intersection.
export function updateCarDirections(state: State): void {
  state.cars.forEach((car) => {
    updateCarDirection(state, car);
  });
}

function isEligibleToTurn(state: State, car: Car): boolean {
  const onAvenue = isOnAvenue(car.angle);
  const isPositive = onAvenue ? car.angle === ANGLE.north : car.angle === ANGLE.east;
  const direction = isPositive ? 1 : -1;

  const intersection = state.intersections[car.avenueIndex]?.[car.streetIndex];

  if (!intersection) {
    throw new IntersectionNotFoundError(car.avenueIndex, car.streetIndex);
  }

  const stopLine = intersection.stopLine[car.angle];

  if (!stopLine) {
    throw new Error(`Stop line not found for angle ${String(car.angle)}`);
  }

  const axisValue = onAvenue ? car.y : car.x;

  if (car.turning.isDecisionMade) {
    const buffer = onAvenue ? 20 : 40;
    const delta = (stopLine.position + (buffer*direction))- axisValue;
    const hasCarLeftIntersection = delta * direction <= 0;

    if (!hasCarLeftIntersection) return false;

    car.turning.isDecisionMade = false;
    car.turning.isTurning = false;
    car.turning.direction = undefined;
  }

  const turnZone = intersection.turnZone[car.angle];
  if (!turnZone) {
    throw new Error(`Turn zone not found for angle ${String(car.angle)}`);
  }

  const dt = (turnZone.position - axisValue) * direction;
  const ds = (stopLine.position - axisValue) * direction;

  return ds >= 0 && dt <= 0;
}

function isUpcomingStreetFlowingEast(index: number): boolean {
  return (index + 1) % 2 === 0;
}

function pick<T>(a: T, b: T): T {
  return Math.random() < 0.5 ? a : b;
}

function updateCarDirection(state: State, car: Car): void {
  if (isEligibleToTurn(state, car)) {
    car.turning.isDecisionMade = true;
    // Randomly decide if the car will turn left, right, or go straight

    const turnCar = Math.random() < 0.5;

    if (!turnCar) return;

    const onAvenue = isOnAvenue(car.angle);

    if (onAvenue) {
      const isPositive = car.angle === ANGLE.north;

      if (isUpcomingStreetFlowingEast(car.streetIndex)) {
        car.turning.direction = isPositive ? TurningDirection.RIGHT : TurningDirection.LEFT;
      } else {
        car.turning.direction = isPositive ? TurningDirection.LEFT : TurningDirection.RIGHT;
      }
    } else {
      // when on a street, at any intersection a car can turn left or right.
      car.turning.direction = pick(TurningDirection.LEFT, TurningDirection.RIGHT);
    }
  }
}
