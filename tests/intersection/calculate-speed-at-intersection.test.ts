import { beforeEach, describe, expect, it, vi } from "vitest";

import { HEADING } from "../../src/cars/spawn";
import { calculateSpeedAtIntersection } from "../../src/intersection/calculate-speed-at-intersection";
import { mustWaitForIntersection } from "../../src/intersection/must-wait-for-intersection";
import { applyStopLineConstraint } from "../../src/intersection/stop-line-constraint";
import { type Car, type Intersection, type State } from "../../src/state";
import {
  mockCar as mockCarDefault,
  mockIntersections,
  mockState as mockStateDefault,
} from "../cars/mocks";

vi.mock("../../src/intersection/must-wait-for-intersection", () => ({
  mustWaitForIntersection: vi.fn(),
}));

vi.mock("../../src/intersection/stop-line-constraint", () => ({
  applyStopLineConstraint: vi.fn(),
}));

describe("calculateTrafficLightSpeed", () => {
  let mockCar: Car;
  let mockState: State;

  /** Subject under test - mimics one tick for one car, rebuild the lookup then decide. */
  const sut = (car: Car) => {
    return calculateSpeedAtIntersection(mockState, car);
  };

  const setMockIntersectionAvenueTrafficLight = (isGreen = true): Intersection[][] => {
    const mockIntersection = mockIntersections[0]![1]!;
    mockIntersection.isAvenueGreen = isGreen;

    mockIntersections[0]![1] = mockIntersection;
    return mockIntersections;
  };

  const setupState = (isGreen = true): State => {
    return { ...mockStateDefault, intersections: setMockIntersectionAvenueTrafficLight(isGreen) };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockState = setupState();
    mockCar = { ...mockCarDefault };
  });

  describe("Avenue North", () => {
    beforeEach(() => {
      mockCar.angle = HEADING.north;
    });

    it("should not handle invalid intersection", () => {
      mockState.intersections = [];

      expect(() => {
        calculateSpeedAtIntersection(mockState, mockCar);
      }).toThrow("Intersection [0][1] does not exist");
    });

    it("should travel through the intersection", () => {
      vi.mocked(mustWaitForIntersection).mockReturnValue(false);

      const result = sut(mockCar);

      expect(result).toBe(2);
    });

    it("should wait at the intersection", () => {
      vi.mocked(mustWaitForIntersection).mockReturnValue(true);

      const result = sut(mockCar);

      expect(result).toBe(0);
    });

    it("should slow down for a red light", () => {
      mockState = setupState(false);

      vi.mocked(mustWaitForIntersection).mockReturnValue(false);
      vi.mocked(applyStopLineConstraint).mockReturnValue(1.1);

      const result = sut(mockCar);

      expect(result).toBe(1.1);
    });
  });

  describe("Avenue South", () => {
    beforeEach(() => {
      mockCar.angle = HEADING.south;
      mockState = setupState(false);
    });

    it("should stop at the red light", () => {
      vi.mocked(mustWaitForIntersection).mockReturnValue(false);
      vi.mocked(applyStopLineConstraint).mockReturnValue(0);

      const result = sut(mockCar);

      expect(result).toBe(0);
    });
  });

  describe("Street East", () => {
    beforeEach(() => {
      mockCar.angle = HEADING.east;
      mockState = setupState(false);
    });

    it("should handle a green light, with the intersection not being grid locked", () => {
      vi.mocked(mustWaitForIntersection).mockReturnValue(false);

      const result = sut(mockCar);

      expect(result).toBe(2);
    });

    it("should handle a green light, with the intersection being grid locked", () => {
      vi.mocked(mustWaitForIntersection).mockReturnValue(true);

      const result = sut(mockCar);

      expect(result).toBe(0);
    });
  });

  describe("Street West", () => {
    beforeEach(() => {
      mockCar.angle = HEADING.west;
      mockState = setupState(true);
    });

    it("should handle a red light", () => {
      vi.mocked(mustWaitForIntersection).mockReturnValue(false);
      vi.mocked(applyStopLineConstraint).mockReturnValue(1.1);

      const result = sut(mockCar);

      expect(result).toBe(1.1);
    });
  });
});
