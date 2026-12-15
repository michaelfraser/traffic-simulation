import type { Coordinate } from "../../src/state";

import { describe, expect, it } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { TurningDirection } from "../../src/state";
import { generateTurningPoints } from "../../src/world/generate-turning-points";

const ARGS = [100, 200, 40, 20] as const; // x, y, avenueWidth, streetWidth

const EXPECTED: Record<TurningDirection, Record<keyof typeof ANGLE, Coordinate>> = {
  [TurningDirection.LEFT]: {
    east: { x: 113, y: 210 },
    north: { x: 108, y: 195 },
    south: { x: 103, y: 205 },
    west: { x: 88, y: 190 },
  },
  [TurningDirection.RIGHT]: {
    east: { x: 85, y: 190},
    north: { x: 115, y: 195 },
    south: { x: 85, y: 205 },
    west: { x: 113, y: 210 },
  },
};

const cases = Object.entries(EXPECTED).flatMap(([direction, byAngle]) =>
  Object.entries(byAngle).map(([angleName, expected]) => ({
    angleName: angleName as keyof typeof ANGLE,
    direction: direction as keyof typeof TurningDirection,
    expected,
  }))
);

describe("generateTurningPoints", () => {
  it("generates exactly one point per direction and angle", () => {
    const result = generateTurningPoints(...ARGS);

    expect(Object.keys(result).sort()).toEqual(Object.keys(EXPECTED).sort());
    for (const points of Object.values(result)) {
      expect(Object.keys(points)).toHaveLength(Object.keys(ANGLE).length);
    }
  });

  it.each(cases)(
    "travelling $angleName and turning $direction",
    ({ angleName, direction, expected }) => {
      const result = generateTurningPoints(...ARGS);

      expect(result[direction]?.[ANGLE[angleName]]).toEqual(expected);
    }
  );

  it("should throw   for an unsupported angle", () => {
    (ANGLE as Record<string, number>).unsupported = 999;
    expect(() => generateTurningPoints(...ARGS)).toThrow("Unsupported angle: 999");
  });
});
