import type { CarAhead } from "../../src/cars/find-car-ahead";
import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { carAheadConstraint } from "../../src/cars/car-ahead-constraint";
import { findCarAhead } from "../../src/cars/find-car-ahead";
import { mockCar as defaultMockCar, mockState as defaultMockState } from "./mocks";

vi.mock("../../src/cars/find-car-ahead", () => ({
  findCarAhead: vi.fn(),
}));

const createMockCarAhead = (gap: number): CarAhead => ({
  car: { ...defaultMockCar },
  gap,
});

describe("carAheadConstraint", () => {
  let mockCar: Car;
  let mockState: State;

  beforeEach(() => {
    vi.clearAllMocks();
    mockCar = { ...defaultMockCar };
    mockState = { ...defaultMockState, cars: [] };
  });

  const sut = (): number => {
    return carAheadConstraint(mockState, mockCar);
  };

  it("should return current speed if no car is ahead", () => {
    vi.mocked(findCarAhead).mockReturnValue(undefined);

    const speed = sut();
    expect(speed).toBe(mockCar.speed);
  });

  it("should return 0 speed if gap is <= MINIMUM_DISTANCE", () => {
    vi.mocked(findCarAhead).mockReturnValue(createMockCarAhead(2));

    const speed = sut();
    expect(speed).toBe(0);
  });

  it("should return current speed if gap is greater than BREAKING_DISTANCE", () => {
    vi.mocked(findCarAhead).mockReturnValue(createMockCarAhead(17));

    const speed = sut();
    expect(speed).toBe(mockCar.speed);
  });

  it.each([
    { expected: 1.857, gap: 15 },
    { expected: 0.857, gap: 8 },
    { expected: 0.285, gap: 4 },
  ])("should apply smooth deceleration when gap is $gap", ({ expected, gap }) => {
    vi.mocked(findCarAhead).mockReturnValue(createMockCarAhead(gap));

    const speed = sut();
    expect(speed).toBeCloseTo(expected);
  });
});
