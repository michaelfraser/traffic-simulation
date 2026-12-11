import { describe, expect, test } from "vitest";

import { findIndexOfClosestRoad } from "../../src/cars/find-index-of-closest-road";

describe("Find index of closest road", () => {
  test.each([
    { description: "below the first road", expected: 0, val: 53 },
    { description: "exact match on first road", expected: 0, val: 60 },
    { description: "closer to the first road (60)", expected: 1, val: 150 },
    { description: "closer to the second road (236)", expected: 1, val: 151 },
    { description: "exact match on middle road", expected: 1, val: 236 },
    { description: "midpoint between 412 and 588", expected: 3, val: 500 },
    { description: "above the last road", expected: 5, val: 999 },
  ])("should find the closest index for val $val ($description)", ({ expected, val }) => {
    const streets = [60, 236, 412, 588, 764, 940];
    const closestIndex = findIndexOfClosestRoad(val, streets);
    expect(closestIndex).toBe(expected);
  });
});
