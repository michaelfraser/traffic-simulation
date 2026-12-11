import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { removeOutOfBoundsCars } from "../../src/cars/remove-out-of-bounds-cars";
import {
  mockCar as mockCarAlias,
  mockMapConfig as mockMapConfigAlias,
  mockState as mockStateAlias,
} from "../cars/mocks";

describe("Remove out of bounds cars", () => {
  let mockState: State;
  let mockMapConfig: MapConfig;
  let mockCar: Car;

  beforeEach(() => {
    vi.clearAllMocks();

    mockState = { ...mockStateAlias };
    mockMapConfig = { ...mockMapConfigAlias };
    mockCar = { ...mockCarAlias };
  });

  it("should keep cars that are well inside the boundaries", () => {
    const car1 = { ...mockCar, x: 150, y: 150 };
    const car2: Car = { ...mockCar, x: 500, y: 500 };

    const state: State = { ...mockState, cars: [car1, car2] };

    removeOutOfBoundsCars(state, mockMapConfig);

    expect(state.cars).toHaveLength(2);
    expect(state.cars).toEqual([car1, car2]);
  });

  it("should keep cars sitting exactly on the boundary (inclusive)", () => {
    const car1: Car = { ...mockCar, x: 16, y: 32 };
    const car2: Car = { ...mockCar, x: 16, y: 968 };
    const car3: Car = { ...mockCar, x: 984, y: 32 };
    const car4: Car = { ...mockCar, x: 984, y: 968 };

    const state: State = { ...mockState, cars: [car1, car2, car3, car4] };

    removeOutOfBoundsCars(state, mockMapConfig);

    expect(state.cars).toHaveLength(4);
    expect(state.cars).toEqual([car1, car2, car3, car4]);
  });

  it("should remove all cars as they are 1px beyond the boundary", () => {
    const car1: Car = { ...mockCar, x: 15, y: 32 };
    const car2: Car = { ...mockCar, x: 16, y: 31 };
    const car3: Car = { ...mockCar, x: 16, y: 969 };
    const car4: Car = { ...mockCar, x: 985, y: 32 };
    const car5: Car = { ...mockCar, x: 984, y: 31 };
    const car6: Car = { ...mockCar, x: 985, y: 968 };
    const car7: Car = { ...mockCar, x: 984, y: 969 };

    const state: State = { ...mockState, cars: [car1, car2, car3, car4, car5, car6, car7] };

    removeOutOfBoundsCars(state, mockMapConfig);
    expect(state.cars).toHaveLength(0);
    expect(state.cars).toEqual([]);
  });

  it("should remove cars that drift well past the boundaries (including buffer)", () => {
    const outOfBoundsCar = { ...mockCar, x: 9999, y: 9999 };

    mockState.cars = [mockCar, outOfBoundsCar];

    removeOutOfBoundsCars(mockState, mockMapConfig);

    expect(mockState.cars).toHaveLength(1);
    expect(mockState.cars[0]).toEqual(mockCar);
  });
});
