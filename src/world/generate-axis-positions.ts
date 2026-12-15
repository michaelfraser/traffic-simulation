import type { MapConfig } from "../config";
import type { AxisPositions, State } from "../state";

import { ANGLE } from "../cars/spawn";
import { getRoadValue, isOnAvenue, normaliseDecrement, normaliseIncrement } from "../utils/utils";

// how far between intersections before a turn is allowed
const TURN_APPROACH_RATIO = 0.6;

export function generateAxisPositions(
  state: State,
  mapConfig: MapConfig,
  avenueIndex: number,
  streetIndex: number
): AxisPositions {
  const axisPositions: AxisPositions = {
    stopline: {},
    turnzone: {},
  };

  for (const angle of Object.values(ANGLE)) {
    const onAvenue = isOnAvenue(angle);
    const isPositive = onAvenue ? angle === ANGLE.north : angle === ANGLE.east;
    const direction = isPositive ? 1 : -1;

    // The roads we cross while travelling along the current road
    const crossRoads = onAvenue ? state.streetsY : state.avenuesX;
    const crossIndex = onAvenue ? streetIndex : avenueIndex;

    const stopLineOffset = onAvenue ? mapConfig.halfSt : mapConfig.halfAve;

    const intersection = getRoadValue(crossRoads, crossIndex);

    const maxIndex = crossRoads.length - 1;

    const previousIndex = isPositive
      ? normaliseDecrement(crossIndex)
      : normaliseIncrement(crossIndex, maxIndex);

    let previous;

    if (previousIndex === 0 || previousIndex === maxIndex) {
      switch (angle) {
        case ANGLE.east:
          previous = mapConfig.bounds.minX;
          break;
        case ANGLE.north:
          previous = mapConfig.bounds.minY;
          break;
        case ANGLE.south:
          previous = mapConfig.bounds.maxY;
          break;
        case ANGLE.west:
          previous = mapConfig.bounds.maxX;
          break;
      }
    } else {
      previous = getRoadValue(crossRoads, previousIndex);
    }

    // Project everything onto the direction of travel so one formula covers both cases
    const current = intersection;

    const [from, to] = isPositive ? [previous, current] : [current, previous];

    const turnZonePosition = from + (to - from) * TURN_APPROACH_RATIO;
    const stopLinePosition = current - stopLineOffset * direction;

    axisPositions.turnzone[angle] = { position: Math.floor(turnZonePosition) };
    axisPositions.stopline[angle] = { position: stopLinePosition };
  }

  return axisPositions;
}
