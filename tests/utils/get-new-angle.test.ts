import { describe, expect, it } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { TurningDirection } from "../../src/state";
import { getNewAngle } from "../../src/utils/utils";

const cases = [
  // Turning left (anti-clockwise)
  [TurningDirection.LEFT, ANGLE.east, ANGLE.north],
  [TurningDirection.LEFT, ANGLE.north, ANGLE.west],
  [TurningDirection.LEFT, ANGLE.west, ANGLE.south],
  [TurningDirection.LEFT, ANGLE.south, ANGLE.east], // wraps 360 -> 0

  // Turning right (clockwise)
  [TurningDirection.RIGHT, ANGLE.east, ANGLE.south], // wraps 0 -> 270
  [TurningDirection.RIGHT, ANGLE.south, ANGLE.west],
  [TurningDirection.RIGHT, ANGLE.west, ANGLE.north],
  [TurningDirection.RIGHT, ANGLE.north, ANGLE.east],
] as const;

describe("getNewAngle", () => {
  it.each(cases)(
    "turning %s from %i degrees results in %i degrees",
    (direction, current, expected) => {
      expect(getNewAngle(direction, current)).toBe(expected);
    }
  );
});