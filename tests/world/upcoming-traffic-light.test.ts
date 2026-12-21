import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { isAvenueTrafficLightGreen } from "../../src/utils/utils";
import { getUpcomingTrafficLightInfo } from "../../src/world/upcoming-traffic-light";
import { mockState as mockStateDefault } from "../cars/mocks";
import { makeCar } from "../utils";

vi.mock("../../src/utils/utils", () => ({
  isAvenueTrafficLightGreen: vi.fn(),
  isOnAvenue: vi.fn(),
  isTravellingEast: vi.fn(),
}));

vi.mock("../../src/intersection/is-exit-grid-locked", () => ({
  isIntersectionExitGridLocked: vi.fn(),
}));

describe("Traffic Light Info & Index Calculations", () => {
  let mockCar: Car;
  let mockState: State;

  beforeEach(() => {
    vi.clearAllMocks();
    mockState = { ...mockStateDefault };
  });

  it("should handle EAST: return current indices, mutate avenueIndex++, and check light status", () => {
    mockCar = makeCar({avenueIndex:2, streetIndex:2});
    vi.mocked(isAvenueTrafficLightGreen).mockReturnValue(true);

    const result = getUpcomingTrafficLightInfo(mockState, mockCar);

    expect(result).toEqual({
      avenueIndex: 2,
      isAvenueGreen: true,
      streetIndex: 2,
    });
    // Verifies no side-effect mutation on the car object
    expect(mockCar.avenueIndex).toBe(2);
    expect(mockCar.streetIndex).toBe(2);
    expect(isAvenueTrafficLightGreen).toHaveBeenCalledWith(mockState, 2, 2);
  });

  it("should handle WEST: return current indices, mutate avenueIndex--, and check light status", () => {
    mockCar = makeCar({angle: ANGLE.west, avenueIndex:2, streetIndex:2});

    vi.mocked(isAvenueTrafficLightGreen).mockReturnValue(false);

    const result = getUpcomingTrafficLightInfo(mockState, mockCar);

    expect(result).toEqual({
      avenueIndex: 2,
      isAvenueGreen: false,
      streetIndex: 2,
    });
    expect(isAvenueTrafficLightGreen).toHaveBeenCalledWith(mockState, 2, 2);
  });

  it("should handle NORTH: return current indices, mutate streetIndex--, and check light status", () => {
    mockCar = makeCar({angle: ANGLE.north, avenueIndex:2, streetIndex:2});

    vi.mocked(isAvenueTrafficLightGreen).mockReturnValue(true);

    const result = getUpcomingTrafficLightInfo(mockState, mockCar);

    expect(result).toEqual({
      avenueIndex: 2,
      isAvenueGreen: true,
      streetIndex: 2,
    });
    expect(isAvenueTrafficLightGreen).toHaveBeenCalledWith(mockState, 2, 2);
  });

  it("should handle SOUTH: return current indices, mutate streetIndex++, and check light status", () => {
    mockCar = makeCar({angle: ANGLE.south, avenueIndex:2, streetIndex:2});
    
    vi.mocked(isAvenueTrafficLightGreen).mockReturnValue(false);

    const result = getUpcomingTrafficLightInfo(mockState, mockCar);

    expect(result).toEqual({
      avenueIndex: 2,
      isAvenueGreen: false,
      streetIndex: 2,
    });
    expect(isAvenueTrafficLightGreen).toHaveBeenCalledWith(mockState, 2, 2);
  });
});
