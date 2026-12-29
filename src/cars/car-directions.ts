import type { MapConfig } from "../config";
import type { AxisPosition, Car, Intersection, State } from "../state";
import type { ChangeLaneScheduler } from "./car.types";

import { createInitialTurning, TurningDirection } from "../state";
import { getIntersection, isOnAvenue, isPositiveDirection, isRandomChoice, isTravellingEast } from "../utils/utils";
import { getCarLane } from "./lane-centre-position";
import { ANGLE } from "./spawn";

export function isCarWithinTurnZone(car: Car, stopLine: AxisPosition, turnZone: AxisPosition): boolean {
  const onAvenue = isOnAvenue(car.angle);
  const isPositive = isPositiveDirection(car.angle);
  const direction = isPositive ? 1 : -1;

  const axisValue = onAvenue ? car.y : car.x;

  const dt = (turnZone.position - axisValue) * direction;
  const ds = (stopLine.position - axisValue) * direction;

  return ds >= 0 && dt <= 0;
}

export function updateCarDirections(state: State, mapConfig: MapConfig, changeLaneScheduler: ChangeLaneScheduler): void {
  for (const car of state.cars) {
    updateCarDirection(state, mapConfig, changeLaneScheduler, car);
  }
}

function getTurningDirection(car: Car): TurningDirection {
  const onAvenue = isOnAvenue(car.angle);

  if (onAvenue) {
    const isPositive = car.angle === ANGLE.north;
    const isEast = isTravellingEast(car.streetIndex);

    if (isPositive) {
      return isEast ? TurningDirection.RIGHT : TurningDirection.LEFT;
    } else {
      return isEast ? TurningDirection.LEFT : TurningDirection.RIGHT;
    }
  } else {
    return car.laneIndex === 0 ? TurningDirection.LEFT : TurningDirection.RIGHT;
  }
}

function hasLeftCarIntersection(mapConfig: MapConfig, car: Car, stopLine: AxisPosition): boolean {
  const onAvenue = isOnAvenue(car.angle);
  const isPositive = car.angle === ANGLE.north || car.angle === ANGLE.east;
  const direction = isPositive ? 1 : -1;

  const axisValue = onAvenue ? car.y : car.x;

  const buffer = onAvenue ? mapConfig.streetWidth : mapConfig.avenueWidth;
  const delta = stopLine.position + buffer * direction - axisValue;
  const hasCarLeftIntersection = delta * direction <= 0;

  return hasCarLeftIntersection;
}

function updateCarDirection(state: State, mapConfig: MapConfig, changeLaneScheduler: ChangeLaneScheduler, car: Car): void {

  const isChangingLanes = changeLaneScheduler.activeByCarId.get(car.id);
  if (isChangingLanes) {
    return;
  }

  const intersection: Intersection = getIntersection(state, car.avenueIndex, car.streetIndex);

  const stopLine = intersection.stopLine[car.angle];
  const turnZone = intersection.turnZone[car.angle];

  if (!stopLine || !turnZone) {
    throw new Error(`Stop line or turn zone not found for angle ${String(car.angle)}`);
  }


  if (car.turning.isDecisionMade) {
    if (hasLeftCarIntersection(mapConfig, car, stopLine)) {
      car.turning = createInitialTurning();
      return;
    } else {
      return;
    }
  }

  if (!isCarWithinTurnZone(car, stopLine, turnZone)) {
    return;
  }

  car.turning.isDecisionMade = true;

  if (isRandomChoice()) {
    const turnDirection = getTurningDirection(car);
    const requiredLaneIndex = turnDirection === TurningDirection.LEFT ? 0 : 1;
    const currentLaneIndex = getCarLane(mapConfig, car, intersection);

    // TODO:  Fix this difficult issue, where cars are drifting off the lanes.
    if (currentLaneIndex === -1) {
      const index = state.cars.findIndex((c) => c.id === car.id);
      if (index !== -1) {
        state.cars.splice(index, 1);
        state.carsById.delete(car.id);
      }
    }

    if (currentLaneIndex === requiredLaneIndex) {
      car.turning.direction = turnDirection;
    }
  }
}
