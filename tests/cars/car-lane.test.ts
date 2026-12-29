import type { Intersection } from "../../src/state";

import { describe, expect, it } from "vitest";

import { getCarLane } from "../../src/cars/lane-centre-position";
import { ANGLE } from "../../src/cars/spawn";
import { getIntersection } from "../../src/utils/utils";
import {
  mockCar as mockCarDefault,
  mockIntersections,
  mockMapConfig,
  mockState as mockStateDefault,
} from "./mocks";

const mockState = { ...mockStateDefault, intersections: mockIntersections };
const mockIntersection: Intersection = getIntersection(mockState, 0, 1);

describe("getCarLane", () => {
  describe("Avenue lanes (North)", () => {
    // Lane 0: 100 to 110
    // Lane 1: 111 to 120

    it.each([
      { carX: 100, description: "at start of lane 0", expectedLane: 0 },
      { carX: 105, description: "in middle of lane 0", expectedLane: 0 },
      { carX: 110, description: "at boundary between lane 0 and 1", expectedLane: 0 },
      { carX: 115, description: "in middle of lane 1", expectedLane: 1 },
      { carX: 120, description: "at end of lane 1", expectedLane: 1 },
    ])("correctly identifies lane $expectedLane ($description)", ({ carX, expectedLane }) => {
      const mockCar = { ...mockCarDefault, angle: ANGLE.north, x: carX, y: 150 };

      const lane = getCarLane(mockMapConfig, mockCar, mockIntersection);
      expect(lane).toBe(expectedLane);
    });
  });

  describe("Avenue lanes (South)", () => {
    // Lane 0: 90 to 100
    // Lane 1: 80 to 89
    it.each([
      { carX: 90, description: "at boundary between lane 0 and 1", expectedLane: 0 },
      { carX: 95, description: "in middle of lane 1", expectedLane: 0 },
      { carX: 100, description: "at end of lane 1", expectedLane: 0 },
      { carX: 80, description: "at start of lane 0", expectedLane: 1 },
      { carX: 85, description: "in middle of lane 0", expectedLane: 1 },
      
    ])("correctly identifies lane $expectedLane ($description)", ({ carX, expectedLane }) => {
      const mockCar = {
        ...mockCarDefault,
        angle: ANGLE.south,
        x: carX,
        y: 150,
      };

      const lane = getCarLane(mockMapConfig, mockCar, mockIntersection);
      expect(lane).toBe(expectedLane);
    });
  });

  describe("Street lanes (East)", () => {
    // Lane 0: 200 to 210
    // Lane 1: 199 to 190
    it.each([
      { carY: 200, description: "at start of lane 0", expectedLane: 0 },
      { carY: 205, description: "in middle of lane 0", expectedLane: 0 },
      { carY: 210, description: "at end of lane 0", expectedLane: 0 },
      { carY: 195, description: "in middle of lane 1", expectedLane: 1 },
      { carY: 190, description: "at end of lane 1", expectedLane: 1 },
    ])("correctly identifies lane $expectedLane ($description)", ({ carY, expectedLane }) => {
      const mockCar = {
        ...mockCarDefault,
        angle: ANGLE.east,
        x: 150,
        y: carY,
      };

      const lane = getCarLane(mockMapConfig, mockCar, mockIntersection);
      expect(lane).toBe(expectedLane);
    });
  });

  describe("Street lanes (West)", () => {
    // Lane 0: 190 to 200
    // Lane 1: 201 to 210
    it.each([
      { carY: 190, description: "at start of lane 0", expectedLane: 0 },
      { carY: 195, description: "in middle of lane 0", expectedLane: 0 },
      { carY: 200, description: "at boundary between lanes", expectedLane: 0 },
      { carY: 205, description: "in middle of lane 1", expectedLane: 1 },
      { carY: 210, description: "at end of lane 1", expectedLane: 1 },
    ])("correctly identifies lane $expectedLane ($description)", ({ carY, expectedLane }) => {
      const mockCar = {
        ...mockCarDefault,
        angle: ANGLE.west,
        x: 150,
        y: carY,
      };

      const lane = getCarLane(mockMapConfig, mockCar, mockIntersection);
      expect(lane).toBe(expectedLane);
    });
  });
// TODO: Find a solution to this problem and remove the temporary fix.
/* 
  describe("Error handling", () => {
    it.each([
      {
        carX: 999,
        carY: 150,
        description: "throws an error when the car position falls outside x boundary",
      },
      {
        carX: 150,
        carY: 999,
        description: "throws an error when the car position falls outside y boundary",
      },
    ])("$description", ({ carX, carY }) => {
      const mockCar = { ...mockCarDefault, x: carX, y: carY };

      expect(() => getCarLane(mockMapConfig, mockCar, mockIntersection)).toThrow(
        "Unable to identify lane"
      );
    });
  });
*/  
});
