import type { Car } from "../state";

import { isOnAvenue } from "../utils/utils";
import { ANGLE } from "./spawn";

export interface CarAhead {
  car: Car;
  gap: number;
}

export interface NextRoad {
  avenueIndex: number;
  streetIndex: number;
}

/*
  Find the car infront which is on the same road.
*/  
export function findCarAhead(cars: Car[], car: Car): CarAhead | undefined {
  const laneTolerance = 5;
  const nextRoad = getNextRoadIndexes(car);
  const isAvenue = isOnAvenue(car.angle);

  const direction = isAvenue
    ? (car.angle === ANGLE.north ? 1 : -1)
    : (car.angle === ANGLE.east ? 1 : -1);

  let carInFront: Car | undefined;
  let minGap = Infinity;

  for (const other of cars) {
    if (canSkipOtherCar(car, other, nextRoad)) continue;

    const axisPosition = isAvenue ? car.x - other.x : car.y - other.y;
    if (Math.abs(axisPosition) >= laneTolerance) continue;

    const along = isAvenue ? (other.y - car.y) : (other.x - car.x);
    const distAhead = along * direction;      // positive = in front
    if (distAhead < 0) continue;        // behind us

    const gap = distAhead - car.length;
    if (gap >= -2 && gap < minGap) {
      minGap = gap;
      carInFront = other;
    }
  }

  return carInFront ? { car: carInFront, gap: minGap } : undefined;
}

function canSkipOtherCar(car: Car, other: Car, nextRoad: NextRoad): boolean {

  if (car.angle !== other.angle) return true;

  if (car.id === other.id) return true;

  if (car.laneIndex !== other.laneIndex) return true;

  if (
    car.avenueIndex === other.avenueIndex &&
    car.streetIndex === other.streetIndex
  ) {
    return false;
  }

  if (
    other.avenueIndex === nextRoad.avenueIndex &&
    other.streetIndex === nextRoad.streetIndex
  ) {
    return false;
  }

  return false;
}
/*
  Get the indexes for the next section of road in the direction the car is travelling
*/
function getNextRoadIndexes(car: Car): NextRoad {
  switch (car.angle) {
    case ANGLE.east:
      return { avenueIndex: car.avenueIndex + 1, streetIndex: car.streetIndex };
    case ANGLE.north:
      return { avenueIndex: car.avenueIndex, streetIndex: car.streetIndex + 1 };
    case ANGLE.south:
      return { avenueIndex: car.avenueIndex, streetIndex: car.streetIndex - 1 };
    case ANGLE.west:
      return { avenueIndex: car.avenueIndex - 1, streetIndex: car.streetIndex };
    default:
      throw new Error(`Invalid car angle: ${String(car.angle)}`);
  }
}
