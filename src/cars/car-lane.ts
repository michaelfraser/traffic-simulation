import type { MapConfig } from "../config";
import type { Car, Intersection } from "../state";

import { isOnAvenue } from "../utils/utils";
import { ANGLE } from "./spawn";

/** The positions for the lane boundaries, this is relative to the direction of travel */
interface LaneBoundary {
  leftPosition: number;
  rightPosition: number;
}

export function getCarLane(mapConfig: MapConfig, car: Car, intersection: Intersection): number {
  const onAvenue = isOnAvenue(car.angle);
  const laneWidth = onAvenue ? mapConfig.avenueWidth / 4 : mapConfig.streetWidth / 2;
  const axisValue = onAvenue ? car.x : car.y;
  const laneBoundaries: LaneBoundary[] = [];

  if (onAvenue) {
    if (car.angle === ANGLE.north) {
      laneBoundaries.push({
        leftPosition: intersection.x,
        rightPosition: intersection.x + laneWidth,
      });
      laneBoundaries.push({
        leftPosition: intersection.x + laneWidth,
        rightPosition: intersection.x + 2 * laneWidth,
      });
    } else {
      laneBoundaries.push({
        leftPosition: intersection.x,
        rightPosition: intersection.x - laneWidth,
      });
      laneBoundaries.push({
        leftPosition: intersection.x - laneWidth,
        rightPosition: intersection.x - 2 * laneWidth,
      });
    }
  } else {
    if (car.angle === ANGLE.east) {
      laneBoundaries.push({
        leftPosition: intersection.y + laneWidth,
        rightPosition: intersection.y,
      });
      laneBoundaries.push({
        leftPosition: intersection.y,
        rightPosition: intersection.y - laneWidth,
      });
    } else {
      laneBoundaries.push({
        leftPosition: intersection.y - laneWidth,
        rightPosition: intersection.y,
      });
      laneBoundaries.push({
        leftPosition: intersection.y,
        rightPosition: intersection.y + laneWidth,
      });
    }
  }

  let currentLaneIndex = -1;
  for (let i = 0; i < laneBoundaries.length; i++) {
    const boundary = laneBoundaries[i];

    if (!boundary) {
      continue;
    }

    const { leftPosition, rightPosition } = boundary;
    const min = Math.min(leftPosition, rightPosition);
    const max = Math.max(leftPosition, rightPosition);

    if (axisValue >= min && axisValue <= max) {
      currentLaneIndex = i;
      break;
    }
  }

  return currentLaneIndex;

  // TODO:  Fix this difficult issue, where cars are drifting off the lanes.
  if (currentLaneIndex === -1) {
    const { angle, avenueIndex, streetIndex, x, y } = car;

    throw new Error(
      `Unable to identify lane ${JSON.stringify({ angle, avenueIndex, streetIndex, x, y })}`
    );
  }

  return currentLaneIndex;
}
