import type { AngleValue } from "../../src/cars/spawn";
import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { updateCarRoadIndexes } from "../../src/cars/car-road-indexes";
import { ANGLE } from "../../src/cars/spawn";
import {
  mockCar as mockCarAlias,
  mockMapConfig as mockMapConfigAlias,
  mockState as mockStateAlias,
} from "./mocks";

describe("Update car road indexes", () => {
  let mockCar: Car;
  let mockMapConfig: MapConfig;
  let mockState: State;

  beforeEach(() => {
    vi.clearAllMocks();

    mockCar = { ...mockCarAlias };
    mockState = { ...mockStateAlias };
    mockMapConfig = { ...mockMapConfigAlias };
  });

  it("should throw an error when no avenue exists", () => {
    const state = { ...mockState, avenuesX: new Float32Array() };
    state.cars = [mockCar];

    expect(() => {
      updateCarRoadIndexes(state, mockMapConfig);
    }).toThrow("Invalid Road Index: 0");
  });

  it("should throw an error when no street exists", () => {
    const state = { ...mockState, streetsY: new Float32Array() };
    state.cars = [mockCar];

    expect(() => {
      updateCarRoadIndexes(state, mockMapConfig);
    }).toThrow("Invalid Road Index: 1");
  });

  it("should throw an error when using an unsupported angle", () => {
    const car = { ...mockCar, angle: 999 as AngleValue };
    mockState.cars = [car];

    expect(() => {
      updateCarRoadIndexes(mockState, mockMapConfig);
    }).toThrow("Invalid Car Angle: 999");
  });

  describe("updateCarRoadIndexes at the edge of the grid", () => {
    const cases: {
      car: Partial<Car>;
      expected: { avenueIndex: number; streetIndex: number };
      name: string;
    }[] = [
      {
        car: { angle: ANGLE.north, avenueIndex: 0, streetIndex: 2, x: 100, y: 320 },
        expected: { avenueIndex: 0, streetIndex: 2 },
        name: "should not increment streetIndex when a car moving north has moved passed the last intersection",
      },
      {
        car: { angle: ANGLE.south, y: 60 },
        expected: { avenueIndex: 0, streetIndex: 0 },
        name: "should not decrement streetIndex when a car moving south has moved passed the last intersection",
      },
      {
        car: { angle: ANGLE.west, avenueIndex: 1, streetIndex: 0, x: 179, y: 100 },
        expected: { avenueIndex: 0, streetIndex: 0 },
        name: "should decrement avenueIndex when a car moving West passes the intersection",
      },
      {
        car: { angle: ANGLE.west, avenueIndex: 1, streetIndex: 0, x: 200, y: 100 },
        expected: { avenueIndex: 1, streetIndex: 0 },
        name: "should not decrement avenueIndex when a car moving West is within the intersection",
      },
      {
        car: { angle: ANGLE.north, avenueIndex: 0, streetIndex: 0, x: 100, y: 111 },
        expected: { avenueIndex: 0, streetIndex: 1 },
        name: "should increment streetIndex when a car moving North passes the intersection",
      },
      {
        car: { angle: ANGLE.south, avenueIndex: 0, streetIndex: 2, x: 100, y: 190 },
        expected: { avenueIndex: 0, streetIndex: 1 },
        name: "should decrement streetIndex when a car moving South passes the intersection",
      },
      {
        car: { angle: ANGLE.south, avenueIndex: 0, streetIndex: 1, x: 100, y: 210 },
        expected: { avenueIndex: 0, streetIndex: 1 },
        name: "should not decrement streetIndex when a car moving South is within the intersection",
      },

      {
        car: { angle: ANGLE.east, avenueIndex: 2, streetIndex: 0, x: 310, y: 100 },
        expected: { avenueIndex: 2, streetIndex: 0 },
        name: "should not increment avenueIndex when a car moving east has passed the last intersection",
      },

      {
        car: { angle: ANGLE.west, avenueIndex: 0, streetIndex: 0, x: 90, y: 100 },
        expected: { avenueIndex: 0, streetIndex: 0 },
        name: "should not decrement avenueIndex when a car moving west has moved passed the last intersection",
      },
      {
        car: { angle: ANGLE.north, avenueIndex: 0, streetIndex: 2, x: 100, y: 290 },
        expected: { avenueIndex: 0, streetIndex: 2 },
        name: "should not increment streetIndex when a car moving north has moved passed the last intersection",
      },
      {
        car: { angle: ANGLE.south, y: 60 },
        expected: { avenueIndex: 0, streetIndex: 0 },
        name: "should not decrement streetIndex when a car moving south has moved passed the last intersection",
      },
    ];

    it.each(cases)("$name", ({ car, expected }) => {
      mockState.cars = [{ ...mockCar, ...car }];

      updateCarRoadIndexes(mockState, mockMapConfig);

      expect(mockState.cars[0]).toMatchObject(expected);
    });
  });
});
