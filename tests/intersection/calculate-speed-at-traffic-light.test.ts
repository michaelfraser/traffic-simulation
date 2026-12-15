import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";
import type { UpcomingTrafficLight } from "../../src/world/upcoming-traffic-light";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { calculateSpeedAtTrafficLight } from "../../src/intersection/calculate-speed-at-traffic-light";
import { isIntersectionExitGridLocked } from "../../src/intersection/is-exit-grid-locked";
import { applyStopLineConstraint } from "../../src/intersection/stop-line-constraint";
import { isOnAvenue, isTravellingEast } from "../../src/utils/utils";
import { getUpcomingTrafficLightInfo } from "../../src/world/upcoming-traffic-light";
import { mockCar as mockCarAlias, mockIntersections, mockMapConfig as mockMapConfigAlias, mockState as mockStateAlias } from "../cars/mocks";

vi.mock("../../src/utils/utils", () => ({
  isOnAvenue: vi.fn(),
  isTravellingEast: vi.fn(),
}));

vi.mock("../../src/intersection/is-exit-grid-locked", () => ({
  isIntersectionExitGridLocked: vi.fn(),
}));

vi.mock("../../src/intersection/stop-line-constraint", () => ({
  applyStopLineConstraint: vi.fn(),
}));

vi.mock("../../src/world/upcoming-traffic-light", () => ({
  getUpcomingTrafficLightInfo: vi.fn(),
}));

describe("calculateTrafficLightSpeed", () => {
  let mockCar: Car;
  let mockState: State;
  let mockMapConfig: MapConfig;
  let mockUpcomingTrafficLight: UpcomingTrafficLight;

  beforeEach(() => {
    vi.clearAllMocks();
    mockState = { ...mockStateAlias, intersections: mockIntersections }
    mockCar = { ... mockCarAlias }
    mockMapConfig = { ...mockMapConfigAlias }
    mockUpcomingTrafficLight = {
      avenueIndex: 1,
      isAvenueGreen: true,
      streetIndex: 1,
    };
  });

  describe("Avenue North", () => {
    beforeEach(() => {
      mockCar.angle = ANGLE.north;
      vi.mocked(isOnAvenue).mockReturnValue(true);
    });

    it("should not handle a red light that has invalid streets", () => {
      mockState.streetsY = new Float32Array([]);
      mockState.intersections = [];
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue({...mockUpcomingTrafficLight, isAvenueGreen: false});

      expect(() => {
        calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);
      }).toThrow("Intersection [0][1] does not exist");
    });

    it("should handle travelling north with a green light and the intersection is not grid locked", () => {
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue(mockUpcomingTrafficLight);
      vi.mocked(isIntersectionExitGridLocked).mockReturnValue(false);

      const result = calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);

      expect(result).toBe(2);
    });

    it("should handle with a green light and the intersection is grid locked", () => {
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue(mockUpcomingTrafficLight);
      vi.mocked(isIntersectionExitGridLocked).mockReturnValue(true);

      const result = calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);

      expect(result).toBe(0);
    });

    it("should handle a red light", () => {
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue({...mockUpcomingTrafficLight, isAvenueGreen: false});
      vi.mocked(applyStopLineConstraint).mockReturnValue(1.1);

      const result = calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);

      expect(result).toBe(1.1);
    });
  });

  describe("Avenue South", () => {
    beforeEach(() => {
      mockCar.angle = ANGLE.south;
      mockUpcomingTrafficLight.isAvenueGreen = false;
      vi.mocked(isOnAvenue).mockReturnValue(false);
    });

    it("should handle a red light", () => {
      vi.mocked(isTravellingEast).mockReturnValue(false);
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue(mockUpcomingTrafficLight);
      vi.mocked(applyStopLineConstraint).mockReturnValue(1.1);

      const result = calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);

      expect(result).toBe(0);
    });
  });

  describe("Street East", () => {
    beforeEach(() => {
      mockCar.angle = ANGLE.east;
      mockUpcomingTrafficLight.isAvenueGreen = false;
      vi.mocked(isOnAvenue).mockReturnValue(false);
    });

    it("should handle a green light, with the intersection not being grid locked", () => {
      vi.mocked(isTravellingEast).mockReturnValue(true);
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue(mockUpcomingTrafficLight);
      vi.mocked(isIntersectionExitGridLocked).mockReturnValue(false);

      const result = calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);

      expect(result).toBe(2);
    });

    it("should handle a green light, with the intersection being grid locked", () => {
      vi.mocked(isTravellingEast).mockReturnValue(true);
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue(mockUpcomingTrafficLight);
      vi.mocked(isIntersectionExitGridLocked).mockReturnValue(true);

      const result = calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);

      expect(result).toBe(0);
    });
  });

  describe("Street West", () => {
    beforeEach(() => {
      mockCar.angle = ANGLE.west;
      mockUpcomingTrafficLight.isAvenueGreen = false;
      vi.mocked(isOnAvenue).mockReturnValue(false);
    });

    it("should handle a red light", () => {
      mockUpcomingTrafficLight.isAvenueGreen = true;
      vi.mocked(isTravellingEast).mockReturnValue(false);
      vi.mocked(getUpcomingTrafficLightInfo).mockReturnValue(mockUpcomingTrafficLight);
      vi.mocked(applyStopLineConstraint).mockReturnValue(1.1);

      const result = calculateSpeedAtTrafficLight(mockState, mockMapConfig, mockCar);

      expect(result).toBe(1.1);
    });
  });
});
