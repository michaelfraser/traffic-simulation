import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { checkToStartTurning } from "../../src/cars/check-to-start-turning";
import { ANGLE } from "../../src/cars/spawn";
import { getStopLinePosition } from "../../src/intersection/calculate-speed-at-intersection";
import { TurningDirection } from "../../src/state";
import { assertTurningDirection, isOnAvenue } from "../../src/utils/utils";
import {
  mockCar as mockCarAlias,
  mockMapConfig as mockMapConfigAlias,
  mockState as mockStateAlias,
} from "./mocks";

vi.mock("../../src/intersection/calculate-speed-at-intersection", () => ({
  getStopLinePosition: vi.fn(),
}));

vi.mock("../../src/utils/utils", () => ({
  assertTurningDirection: vi.fn(),
  isOnAvenue: vi.fn(),
}));

describe("updateTurning", () => {
  let mockCar: Car;
  let mockState: State;
  let mockMapConfig: MapConfig;

  beforeEach(() => {
    vi.clearAllMocks();
    mockCar = structuredClone(mockCarAlias);
    mockState = structuredClone(mockStateAlias);
    mockMapConfig = structuredClone(mockMapConfigAlias);
  });

  describe.each([
    {
      angle: ANGLE.north,
      atStopLine: 86,
      beforeStopLine: 81,
      coordinateProp: "y" as const,
      direction: "North",
      isOnAvenueResult: true,
      passedStopLine: 90,
      stopLine: 90,
      stopLineArgs: () => [mockState, mockCar] as const,
    },
    {
      angle: ANGLE.south,
      atStopLine: 94,
      beforeStopLine: 99,
      coordinateProp: "y" as const,
      direction: "South",
      isOnAvenueResult: true,
      passedStopLine: 90,
      stopLine: 90,
      stopLineArgs: () => [mockState, mockCar] as const,
    },
    {
      angle: ANGLE.east,
      atStopLine: 86,
      beforeStopLine: 81,
      coordinateProp: "x" as const,
      direction: "East",
      isOnAvenueResult: false,
      passedStopLine: 90,
      stopLine: 90,
      stopLineArgs: () => [mockState, mockCar] as const,
    },
    {
      angle: ANGLE.west,
      atStopLine: 94,
      beforeStopLine: 99,
      coordinateProp: "x" as const,
      direction: "West",
      isOnAvenueResult: false,
      passedStopLine: 90,
      stopLine: 90,
      stopLineArgs: () => [mockState, mockCar] as const,
    },
  ])(
    "Going $direction",
    ({
      angle,
      atStopLine,
      beforeStopLine,
      coordinateProp,
      isOnAvenueResult,
      passedStopLine,
      stopLine,
      stopLineArgs,
    }) => {
      beforeEach(() => {
        vi.mocked(isOnAvenue).mockReturnValue(isOnAvenueResult);

        mockCar.angle = angle;
        mockCar.turning.isDecisionMade = true;
        mockCar.turning.isTurning = false;
      });

      it("should return early if a decision has not been made", () => {
        mockCar.turning.isDecisionMade = false;

        checkToStartTurning(mockState, mockMapConfig, mockCar);

        expect(isOnAvenue).not.toHaveBeenCalled();

        expect(getStopLinePosition).not.toHaveBeenCalled();
        expect(mockCar.turning.isDecisionMade).toBe(false);
        expect(mockCar.turning.isTurning).toBe(false);
      });

      it("should return early if the car is already turning", () => {
        mockCar.turning.isTurning = true;

        checkToStartTurning(mockState, mockMapConfig, mockCar);

        expect(isOnAvenue).not.toHaveBeenCalled();
        expect(getStopLinePosition).not.toHaveBeenCalled();
        expect(mockCar.turning.isDecisionMade).toBe(true);
        expect(mockCar.turning.isTurning).toBe(true);
      });

      it("should not set isTurning to true just before the stop line", () => {
        vi.mocked(getStopLinePosition).mockReturnValue(stopLine);
        vi.mocked(assertTurningDirection).mockReturnValue(true);

        mockCar[coordinateProp] = beforeStopLine;
        mockCar.turning.direction = TurningDirection.LEFT;

        checkToStartTurning(mockState, mockMapConfig, mockCar);

        expect(assertTurningDirection).toHaveBeenCalledWith(TurningDirection.LEFT);
        expect(isOnAvenue).toHaveBeenCalledWith(angle);
        expect(getStopLinePosition).toHaveBeenCalledWith(...stopLineArgs());
        expect(mockCar.turning.isTurning).toBe(false);
      });

      it("should set isTurning to true when reaches the stop line", () => {
        vi.mocked(getStopLinePosition).mockReturnValue(stopLine);
        vi.mocked(assertTurningDirection).mockReturnValue(true);

        mockCar[coordinateProp] = atStopLine;
        mockCar.turning.direction = TurningDirection.LEFT;

        checkToStartTurning(mockState, mockMapConfig, mockCar);

        expect(assertTurningDirection).toHaveBeenCalledWith(TurningDirection.LEFT);
        expect(isOnAvenue).toHaveBeenCalledWith(angle);
        expect(getStopLinePosition).toHaveBeenCalledWith(...stopLineArgs());
        expect(mockCar.turning.isTurning).toBe(true);
      });

      it("should set isTurning to true when car has passed the stop line", () => {
        vi.mocked(getStopLinePosition).mockReturnValue(stopLine);
        vi.mocked(assertTurningDirection).mockReturnValue(true);

        mockCar[coordinateProp] = passedStopLine;
        mockCar.turning.direction = TurningDirection.LEFT;

        checkToStartTurning(mockState, mockMapConfig, mockCar);

        expect(assertTurningDirection).toHaveBeenCalledWith(TurningDirection.LEFT);
        expect(isOnAvenue).toHaveBeenCalledWith(angle);
        expect(getStopLinePosition).toHaveBeenCalledWith(...stopLineArgs());
        expect(mockCar.turning.isTurning).toBe(true);
      });
    }
  );
});
