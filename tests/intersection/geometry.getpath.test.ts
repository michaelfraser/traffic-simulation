
import type * as config from "../../src/config";
import type { Movement, MovementPath } from "../../src/intersection/utils";
import type { Intersection } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { getPath } from "../../src/intersection/geometry";
import { geometry } from "../../src/intersection/utils";
import { TurningDirection } from "../../src/state";
import { mockIntersections } from "../cars/mocks";

vi.mock("../../src/config", async (importOriginal) => {
  const actual = await importOriginal<typeof config>();
  return {
    ...actual,
    LANE_WIDTH: 10,
  };
});

interface TestCase {
  expected: MovementPath;
  movement: Movement;
  name: string;
}

const INTERSECTION: Intersection = mockIntersections[0]![0]!;
const PATH_SAMPLES = 16;

const testCases: TestCase[] = [
  {
    expected: {
      end: { x: 120, y: 105 },
      points: [
        { x: 80, y: 105 },
        { x: 82.5, y: 105 },
        { x: 85, y: 105 },
        { x: 87.5, y: 105 },
        { x: 90, y: 105 },
        { x: 92.5, y: 105 },
        { x: 95, y: 105 },
        { x: 97.5, y: 105 },
        { x: 100, y: 105 },
        { x: 102.5, y: 105 },
        { x: 105, y: 105 },
        { x: 107.5, y: 105 },
        { x: 110, y: 105 },
        { x: 112.5, y: 105 },
        { x: 115, y: 105 },
        { x: 117.5, y: 105 },
        { x: 120, y: 105 },
      ],
      start: { x: 80, y: 105 },
    },
    movement: { direction: TurningDirection.DEFAULT, heading: ANGLE.east, laneIndex: 0 },
    name: "straight movement",
  },
  {
    expected: {
      end: { x: 105, y: 110 },
      points: [
        { x: 80, y: 105 },
        { x: 83.02734375, y: 105.01953125 },
        { x: 85.859375, y: 105.078125 },
        { x: 88.49609375, y: 105.17578125 },
        { x: 90.9375, y: 105.3125 },
        { x: 93.18359375, y: 105.48828125 },
        { x: 95.234375, y: 105.703125 },
        { x: 97.08984375, y: 105.95703125 },
        { x: 98.75, y: 106.25 },
        { x: 100.21484375, y: 106.58203125 },
        { x: 101.484375, y: 106.953125 },
        { x: 102.55859375, y: 107.36328125 },
        { x: 103.4375, y: 107.8125 },
        { x: 104.12109375, y: 108.30078125 },
        { x: 104.609375, y: 108.828125 },
        { x: 104.90234375, y: 109.39453125 },
        { x: 105, y: 110 },
      ],
      start: { x: 80, y: 105 },
    },
    movement: { direction: TurningDirection.LEFT, heading: ANGLE.east, laneIndex: 0 },
    name: "left turn",
  },
  {
    expected: {
      end: { x: 85, y: 90 },
      points: [
        { x: 80, y: 95 },
        { x: 80.60546875, y: 94.98046875 },
        { x: 81.171875, y: 94.921875 },
        { x: 81.69921875, y: 94.82421875 },
        { x: 82.1875, y: 94.6875 },
        { x: 82.63671875, y: 94.51171875 },
        { x: 83.046875, y: 94.296875 },
        { x: 83.41796875, y: 94.04296875 },
        { x: 83.75, y: 93.75 },
        { x: 84.04296875, y: 93.41796875 },
        { x: 84.296875, y: 93.046875 },
        { x: 84.51171875, y: 92.63671875 },
        { x: 84.6875, y: 92.1875 },
        { x: 84.82421875, y: 91.69921875 },
        { x: 84.921875, y: 91.171875 },
        { x: 84.98046875, y: 90.60546875 },
        { x: 85, y: 90 },
      ],
      start: { x: 80, y: 95 },
    },

    movement: { direction: TurningDirection.RIGHT, heading: ANGLE.east, laneIndex: 1 },
    name: "right turn",
  },
];

describe("getPath", () => {
  beforeEach(() => {
    geometry.delete(INTERSECTION); // every test starts with a cold cache
  });

  it.each(testCases)("computes the $name and caches it", ({ expected, movement }) => {
    expect(geometry.get(INTERSECTION)).toBeUndefined();

    const path = getPath(INTERSECTION, movement);

    expect(path.points).toHaveLength(PATH_SAMPLES + 1);
    expect(path).toStrictEqual(expected);
    expect(geometry.get(INTERSECTION)?.paths.size).toBe(1);

    // second call is a cache hit: same object, no new entry
    expect(getPath(INTERSECTION, movement)).toBe(path);
    expect(geometry.get(INTERSECTION)?.paths.size).toBe(1);
  });
});
