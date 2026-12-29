import type { MapConfig } from "../config";
import type { Car, Intersection } from "../state";
import type { LaneBoundary, LaneChangeConfig } from "./car.types";
import type { Heading } from "./spawn";

import { LANE_WIDTH } from "../config";
import { isOnAvenue } from "../utils/utils";
import { ANGLE } from "./spawn";

// TODO deprecate the need for mapConfig
export function getCarLane(_mapConfig: MapConfig, car: Car, intersection: Intersection): number {
  const laneBoundaries: LaneBoundary[] = getLaneBoundaries(intersection, car.angle);
  const onAvenue = isOnAvenue(car.angle);
  const axisValue = onAvenue ? car.x : car.y;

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

export function getLaneCentrePosition(
  intersection: Intersection,
  heading: Heading,
  headingConfig: LaneChangeConfig,
  laneIndex: number,
  laneWidth: number = LANE_WIDTH
): number {
  // Get the left-hand position of Lane 0 for the given heading
  const boundary: LaneBoundary[] = getLaneBoundaries(intersection, heading, laneWidth);

  const lane0Boundary = boundary[0];
  if (!lane0Boundary) {
    throw new Error("Invalid Boundary");
  }

  switch (laneIndex) {
    case 0:
      return lane0Boundary.leftPosition + headingConfig.direction * (laneWidth / 2);
    case 1:
      return lane0Boundary.leftPosition + headingConfig.direction * (laneWidth + laneWidth / 2);
    default:
      throw new Error("Invalid Lane Index");
  }
}

function getLaneBoundaries(
  intersection: Intersection,
  heading: Heading,
  laneWidth: number = LANE_WIDTH
): LaneBoundary[] {
  const laneBoundaries: LaneBoundary[] = [];

  switch (heading) {
    case ANGLE.east: {
      laneBoundaries.push({
        leftPosition: intersection.y + laneWidth,
        rightPosition: intersection.y,
      });
      laneBoundaries.push({
        leftPosition: intersection.y,
        rightPosition: intersection.y - laneWidth,
      });
      break;
    }
    case ANGLE.north: {
      laneBoundaries.push({
        leftPosition: intersection.x,
        rightPosition: intersection.x + laneWidth,
      });
      laneBoundaries.push({
        leftPosition: intersection.x + laneWidth,
        rightPosition: intersection.x + 2 * laneWidth,
      });
      break;
    }
    case ANGLE.south: {
      laneBoundaries.push({
        leftPosition: intersection.x,
        rightPosition: intersection.x - laneWidth,
      });
      laneBoundaries.push({
        leftPosition: intersection.x - laneWidth,
        rightPosition: intersection.x - 2 * laneWidth,
      });
      break;
    }
    case ANGLE.west: {
      laneBoundaries.push({
        leftPosition: intersection.y - laneWidth,
        rightPosition: intersection.y,
      });
      laneBoundaries.push({
        leftPosition: intersection.y,
        rightPosition: intersection.y + laneWidth,
      });
      break;
    }
  }

  return laneBoundaries;
}
