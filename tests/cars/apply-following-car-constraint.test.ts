import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { applyFollowingCarConstraint } from "../../src/cars/apply-following-car-constraint";
import { findCarAhead } from "../../src/cars/find-car-ahead";
import { ANGLE } from "../../src/cars/spawn";
import { mockCar as mockCarAlias, mockState as mockStateAlias } from "./mocks";

vi.mock("../../src/cars/find-car-ahead", () => ({
  findCarAhead: vi.fn(),
}));

describe("applyFollowingCarConstraint", () => {

  let mockCar: Car;
  let mockState: State;

  beforeEach(() => {
    vi.clearAllMocks();
    mockCar = mockCarAlias;
    mockState = mockStateAlias;
    mockState.cars = [];
  });

  it("should return current speed if no car is ahead", () => {
    vi.mocked(findCarAhead).mockReturnValue(undefined);

    const speed = applyFollowingCarConstraint(mockState, mockCar);

    expect(speed).toBe(2);
  });

  it("should return current speed if gap is greater than 8", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, y: 20 },
      gap: 9,
    });

    const car = { ...mockCar, speed: 15 };

    const speed = applyFollowingCarConstraint(mockState, car);

    expect(speed).toBe(15);
  });

  it("should snap car position and return 0 speed when gap is less than or equal to targetGap", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, y: 20 },
      gap: 2,
    });

    const car = { ...mockCar, speed: 10, y: 10 };
    const speed = applyFollowingCarConstraint(mockState, car, 2);

    expect(speed).toBe(0);
    expect(car.y).toBe(10);
  });

  it("should snap car position when ANGLE.south", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, angle: ANGLE.south, y: 10 },
      gap: 2,
    });

    const car = { ...mockCar, angle: ANGLE.south, y: 20 };

    const speed = applyFollowingCarConstraint(mockState, car, 2);

    expect(speed).toBe(0);
    expect(car.y).toBe(20);
  });

  it("should snap car position when ANGLE.east", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, x: 20 },
      gap: 2,
    });

    const car = { ...mockCar, x: 10 };

    const speed = applyFollowingCarConstraint(mockState, car, 2);

    expect(speed).toBe(0);
    expect(car.x).toBe(10);
  });

  it("should snap car position when ANGLE.west", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, angle: ANGLE.west, x: 10 },
      gap: 2,
    });

    const car = { ...mockCar, angle: ANGLE.west, x: 20 };

    const speed = applyFollowingCarConstraint(mockState, car, 2);

    expect(speed).toBe(0);
    expect(car.x).toBe(20);
  });

  it("should snap car position when ANGLE.north", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, angle: ANGLE.north, y: 20 },
      gap: 2,
    });

    const car = { ...mockCar, angle: ANGLE.north, y: 10 };

    const speed = applyFollowingCarConstraint(mockState, car, 2);

    expect(speed).toBe(0);
    expect(car.y).toBe(10);
  });

  it("should apply smooth deceleration when gap is between targetGap and 8", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, angle: ANGLE.north, y: 10 },
      gap: 6,
    });

    const car = { ...mockCar, angle: ANGLE.north, x: 0 };
    const speed = applyFollowingCarConstraint(mockState, car, 2);

    expect(speed).toBe(0.6);
  });

  it("should choose constraintSpeed in Math.min if it is lower than the calculated deceleration", () => {
    vi.mocked(findCarAhead).mockReturnValue({
      car: { ...mockCar, angle: ANGLE.north, y: 10 },
      gap: 6,
    });

    const car = { ...mockCar, angle: ANGLE.north, speed: 0.2 };
    const speed = applyFollowingCarConstraint(mockState, car, 2);

    expect(speed).toBe(0.2);
  });
});
