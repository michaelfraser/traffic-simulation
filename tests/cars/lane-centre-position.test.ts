import type { Heading } from "../../src/cars/spawn";
import type { Intersection } from "../../src/state";

import { describe, expect, it } from "vitest";

import { getLaneCentrePosition } from "../../src/cars/lane-centre-position";
import { ANGLE, HEADING } from "../../src/cars/spawn";
import { getIntersection } from "../../src/utils/utils";
import { mockIntersections, mockState as mockStateDefault } from "./mocks";

const mockState = { ...mockStateDefault, intersections: mockIntersections };
const mockIntersection: Intersection = getIntersection(mockState, 0, 1);
const LANE_WIDTH = 10;

describe("getLaneCentrePosition", () => {
  const commonTestCases = [
    { description: "laneIndex: 0", laneIndex: 0 },
    { description: "laneIndex: 1", laneIndex: 1 },
  ];

  describe.each([
    {
      angle: ANGLE.north,
      axis: "x" as const,
      direction: 1,
      expecteds: [105, 115],
      headingName: "Avenue heading North",
    },
    {
      angle: ANGLE.south,
      axis: "x" as const,
      direction: -1,
      expecteds: [95, 85],
      headingName: "Avenue heading South",
    },
    {
      angle: ANGLE.east,
      axis: "y" as const,
      direction: -1,
      expecteds: [205, 195],
      headingName: "Street heading East",
    },
    {
      angle: ANGLE.west,
      axis: "y" as const,
      direction: 1,
      expecteds: [195, 205],
      headingName: "Street heading West",
    },
  ])("$headingName", ({ angle, axis, direction, expecteds }) => {
    it.each(
      commonTestCases.map((tc, index) => ({
        ...tc,
        expected: expecteds[index],
      }))
    )("correctly calculates center position for $description", ({ expected, laneIndex }) => {
      const headingConfig = { axis, direction: direction as -1 | 1 };
      const position = getLaneCentrePosition(
        mockIntersection,
        angle,
        headingConfig,
        laneIndex,
        LANE_WIDTH
      );
      expect(position).toBe(expected);
    });
  });

  describe("Error handling", () => {
    it.each([
      {
        exceptionMessage: "Invalid Lane Index",
        heading: HEADING.north,
        laneIndex: 99,
        name: "inalid lane index",
      },
      {
        exceptionMessage: "Invalid Boundary",
        heading: 123 as Heading,
        laneIndex: 0,
        name: "invalid heading",
      },
    ])(
      "throws an error for invalid input heading $heading, laneIndex $laneIndex",
      ({ exceptionMessage, heading, laneIndex }) => {
        const headingConfig = { axis: "x" as const, direction: 1 as const };
        expect(() =>
          getLaneCentrePosition(mockIntersection, heading, headingConfig, laneIndex, LANE_WIDTH)
        ).toThrow(exceptionMessage);
      }
    );
  });
});
