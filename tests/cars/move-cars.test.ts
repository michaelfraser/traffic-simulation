import type { AngleValue } from "../../src/cars/spawn";
import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { carAheadConstraint } from "../../src/cars/car-ahead-constraint";
import { moveCars } from "../../src/cars/move-cars";
import { ANGLE } from "../../src/cars/spawn";
import { calculateSpeedAtIntersection } from "../../src/intersection/calculate-speed-at-intersection";
import { setRandomSource } from "../../src/utils/random";
import {
  mockCar as mockCarDefault,
  mockMapConfig as mockMapConfigDefault,
  mockState as mockStateDefault,
} from "../cars/mocks";
import { mockRandom } from "../utils";

vi.mock("../../src/cars/car-ahead-constraint", () => ({
  carAheadConstraint: vi.fn(),
}));

vi.mock("../../src/intersection/calculate-speed-at-intersection", () => ({
  calculateSpeedAtIntersection: vi.fn(),
}));

interface MoveCarCase {
  angle: AngleValue;
  expectedFinalSpeed: number;
  expectedSpeedDuringCalc: number;
  followSpeed: number;
  increaseSpeed: boolean;
  initialSpeed: number;
  lightSpeed: number;
  name: string;
  startX: number;
  startY: number;
}

const MOVE_CAR_CASES: MoveCarCase[] = [
  {
    angle: ANGLE.east,
    expectedFinalSpeed: 5,
    expectedSpeedDuringCalc: 2.05,
    followSpeed: 8,
    increaseSpeed: false,
    initialSpeed: 0.5,
    lightSpeed: 5,
    name: "bumps speed below 1 before constraint checks and keeps higher speed",
    startX: 10,
    startY: 20,
  },
  {
    angle: ANGLE.east,
    expectedFinalSpeed: 5,
    expectedSpeedDuringCalc: 1.212,
    followSpeed: 8,
    increaseSpeed: true,
    initialSpeed: 1.2,
    lightSpeed: 5,
    name: "increase initial speed before constraint checks and keeps higher speed",
    startX: 10,
    startY: 20,
  },
  {
    angle: ANGLE.north,
    expectedFinalSpeed: 3.5,
    expectedSpeedDuringCalc: 1,
    followSpeed: 3.5,
    increaseSpeed: false,
    initialSpeed: 1,
    lightSpeed: 7,
    name: "keeps initial speed when already at least 1 and uses minimum constraint",
    startX: 0,
    startY: 0,
  },
  {
    angle: ANGLE.west,
    expectedFinalSpeed: 0.5,
    expectedSpeedDuringCalc: 4,
    followSpeed: 6,
    increaseSpeed: false,
    initialSpeed: 4,
    lightSpeed: 0.2,
    name: "clamps positive speed below 0.5 up to 0.5",
    startX: 50,
    startY: 10,
  },
  {
    angle: ANGLE.west,
    expectedFinalSpeed: 0.5,
    expectedSpeedDuringCalc: 2,
    followSpeed: 0.5,
    increaseSpeed: false,
    initialSpeed: 2,
    lightSpeed: 0.5,
    name: "keeps exact 0.5 boundary speed without clamping",
    startX: 0,
    startY: 0,
  },
  {
    angle: ANGLE.east,
    expectedFinalSpeed: 0,
    expectedSpeedDuringCalc: 3,
    followSpeed: 4,
    increaseSpeed: false,
    initialSpeed: 3,
    lightSpeed: 0,
    name: "sets speed to 0 and stops movement when minimum constraint is 0",
    startX: 12,
    startY: 18,
  },
  {
    angle: ANGLE.south,
    expectedFinalSpeed: 0,
    expectedSpeedDuringCalc: 2,
    followSpeed: -1,
    increaseSpeed: false,
    initialSpeed: 2,
    lightSpeed: 4,
    name: "sets speed to 0 when minimum constraint is negative",
    startX: 5,
    startY: 5,
  },
];

describe("Move Cars", () => {
  let mockState: State;
  let mockMapConfig: MapConfig;

  const createCar = (overrides: Partial<Car>): Car => ({
    ...mockCarDefault,
    ...overrides,
  });

  const runWithSingleCar = (car: Car): Car => {
    mockState.cars = [car];
    moveCars(mockState, mockMapConfig);
    return mockState.cars[0]!;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockState = { ...mockStateDefault };
    mockMapConfig = { ...mockMapConfigDefault };
  });

  it.each(MOVE_CAR_CASES)(
    "$name",
    ({
      angle,
      expectedFinalSpeed,
      expectedSpeedDuringCalc,
      followSpeed,
      increaseSpeed,
      initialSpeed,
      lightSpeed,
      startX,
      startY,
    }) => {
      let observedCarSpeed = -1;

      vi.mocked(calculateSpeedAtIntersection).mockImplementation((_state, car) => {
        observedCarSpeed = car.speed;
        return lightSpeed;
      });
      vi.mocked(carAheadConstraint).mockReturnValue(followSpeed);

      const values: number[] = [];
      if (initialSpeed < 1) {
        values.push(0.7);
      } else {
        values.push(increaseSpeed ? 0.25 : 0.75);
      }

      const randomSpy = mockRandom(values);

      const car = createCar({
        angle,
        speed: initialSpeed,
        x: startX,
        y: startY,
      });

      const updatedCar = runWithSingleCar(car);

      const rad = (angle * Math.PI) / 180;
      const expectedX = startX + Math.cos(rad) * expectedFinalSpeed;
      const expectedY = startY + Math.sin(rad) * expectedFinalSpeed;

      expect(observedCarSpeed).toBe(expectedSpeedDuringCalc);
      expect(calculateSpeedAtIntersection).toHaveBeenCalledTimes(1);
      expect(randomSpy).toHaveBeenCalledTimes(values.length);
      expect(carAheadConstraint).toHaveBeenCalledTimes(1);
      expect(updatedCar.speed).toBe(expectedFinalSpeed);
      expect(updatedCar.x).toBe(expectedX);
      expect(updatedCar.y).toBe(expectedY);
    }
  );
});
