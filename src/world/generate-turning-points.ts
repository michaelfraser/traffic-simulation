import type { AngleValue } from "../cars/spawn";
import type { Coordinate, TurningPoints } from "../state";

import { ANGLE, isHeadingValue } from "../cars/spawn";
import { TurningDirection } from "../state";

interface Offset {
  dx: number;
  dy: number;
}

type OffsetTable = Record<AngleValue, Offset>;

const LEFT_TURN: OffsetTable = {
  [ANGLE.east]: { dx: 3 / 8, dy: 1 / 2 },
  [ANGLE.north]: { dx: 0, dy: -1 / 4 },
  [ANGLE.south]: { dx: -1 / 8, dy: 1 / 4 },
  [ANGLE.west]: { dx: -4 / 8, dy: -1 / 2 },
};

const LEFT_TURN_PADDING: OffsetTable = {
  [ANGLE.east]: { dx: 0, dy: 0 },
  [ANGLE.north]: { dx: 0, dy: 0 },
  [ANGLE.south]: { dx: 8, dy: 0 },
  [ANGLE.west]: { dx: 0, dy: 0 },
};

const RIGHT_TURN: OffsetTable = {
  [ANGLE.east]: { dx: -3 / 8, dy: -1 / 2 },
  [ANGLE.north]: { dx: 3 / 8, dy: -1 / 4 },
  [ANGLE.south]: { dx: -3 / 8, dy: 1 / 4 },
  [ANGLE.west]: { dx: 1 / 8, dy: 1 / 2 },
};

const RIGHT_TURN_PADDING: OffsetTable = {
  [ANGLE.east]: { dx: 0, dy: 0 },
  [ANGLE.north]: { dx: 0, dy: 0 },
  [ANGLE.south]: { dx: 0, dy: 0 },
  [ANGLE.west]: { dx: 8, dy: 0 },
};

export function generateTurningPoints(
  x: number,
  y: number,
  avenueWidth: number,
  streetWidth: number
): TurningPoints {
  const turningPoints: TurningPoints = {};

  const turnDirections = [TurningDirection.LEFT, TurningDirection.RIGHT]

  for (const direction of Object.values(turnDirections)) {
    turningPoints[direction] ??= {};

    for (const angle of Object.values(ANGLE)) {
      turningPoints[direction][angle] =
        direction === TurningDirection.RIGHT
          ? generateTurningPoint(
              RIGHT_TURN,
              RIGHT_TURN_PADDING,
              angle,
              x,
              y,
              avenueWidth,
              streetWidth
            )
          : generateTurningPoint(
              LEFT_TURN,
              LEFT_TURN_PADDING,
              angle,
              x,
              y,
              avenueWidth,
              streetWidth
            );
    }
  }

  return turningPoints;
}

function generateTurningPoint(
  table: OffsetTable,
  paddingTable: OffsetTable,
  angle: AngleValue,
  x: number,
  y: number,
  avenueWidth: number,
  streetWidth: number
): Coordinate {
  if (!isHeadingValue(angle)) {
    throw new Error(`Unsupported angle: ${String(angle)}`);
  }

  const offset = table[angle];
  const padding = paddingTable[angle];

  return {
    x: x + padding.dx + offset.dx * avenueWidth,
    y: y + padding.dy + offset.dy * streetWidth,
  };
}
