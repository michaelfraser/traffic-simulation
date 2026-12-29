import type { MapConfig } from "../../src/config";
import type { State } from "../../src/state";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { __testResetSpawnTimer, ANGLE, spawnCars } from "../../src/cars/spawn";
import { mockCar, mockIntersections, mockMapConfig as mockMapConfigAlias, mockState as mockStateAlias } from "./mocks";

interface SpawnCase {
  colour: string;
  direction: keyof typeof ANGLE;
  expected: (config: MapConfig) => Record<string, unknown>;
  randoms: number[];
}

const AVENUE = { value: 200 };
const CAR_WIDTH = 4;

const avenueLane = (config: MapConfig) => config.avenueWidth / 4; // random 0.1 => first lane option
const streetLane = (config: MapConfig) => config.halfSt / 2; // random 0.9 => second lane option

const cases: SpawnCase[] = [
    {
    colour: "#3b82f6",
    direction: "north",
    expected: (config) => ({
      avenueIndex: 1,
      streetIndex: 0,
      x: AVENUE.value + avenueLane(config) - CAR_WIDTH,
      y: config.bounds.minY,
    }),
    randoms: [0.1, 0.4, 0.1, 0.2, 1.123], // pick=avenue, avenueIndex=1, forward=false, pick lane=one, partial speed=1.123
  },
  {
    colour: "#3b82f6",
    direction: "north",
    expected: (config) => ({
      avenueIndex: 1,
      streetIndex: 0,
      x: AVENUE.value + avenueLane(config) + CAR_WIDTH,
      y: config.bounds.minY,
    }),
    randoms: [0.1, 0.4, 0.1, 0.6, 1.123], // pick=avenue, avenueIndex=1, forward=false, pick lane=two
  },
  {
    colour: "#10b981",
    direction: "south",
    expected: (config) => ({
      avenueIndex: 1,
      streetIndex: 2,
      x: AVENUE.value - avenueLane(config) - CAR_WIDTH,
      y: config.bounds.maxY,
    }),
    randoms: [0.1, 0.4, 0.6, 0.6, 1.123], // pick=avenue, avenueIndex=1, forward=true, pick lane=two
  },
  {
    colour: "#ef4444",
    direction: "east",
    expected: (config) => ({
      avenueIndex: 0,
      streetIndex: 1,
      x: config.bounds.minX,
      y: 200 + streetLane(config),
    }),
    randoms: [0.9, 0.4, 0.6, 1.123], // pick=street, streetIndex=1, pick lane=upper
  },
  {
    colour: "#f59e0b",
    direction: "west",
    expected: (config) => ({
      avenueIndex: 2,
      streetIndex: 0,
      x: config.bounds.maxX,
      y: 100 - streetLane(config),
    }),
    randoms: [0.9, 0.1, 0.3, 1.123], // pick=street, streetIndex=0, pick lane=lower
  },
];

describe("spawnCars", () => {
  let mockState: State;
  let mockMapConfig: MapConfig;

  beforeEach(() => {
    vi.clearAllMocks();
    mockMapConfig = { ...mockMapConfigAlias };
    mockState = { ...mockStateAlias, cars: [], intersections: mockIntersections };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
  it("should respect spawn timer throttling and skip spawning when timer is below interval", () => {
    __testResetSpawnTimer();

    // 1st call: spawnTimer starts at 8 -> increments to 9 (>= 8), spawns cars, resets timer to 0
    spawnCars(mockState, mockMapConfig, 1);
    expect(mockState.cars.length).toBe(1);
    
    // 2nd call immediately: spawnTimer is 0 -> increments to 1 (< 8), skips spawn
    spawnCars(mockState, mockMapConfig, 1);
    expect(mockState.cars.length).toBe(1);
  });

  it("should trigger overpopulation warning and skip spawning if MAX_CARS is exceeded", () => {
    __testResetSpawnTimer();

    mockState.cars = Array.from({ length: 400 }, () => mockCar);

    spawnCars(mockState, mockMapConfig, 1);

    expect(mockState.cars.length).toBe(400);
  });

  it.each(cases)("spawns a $direction car", ({ colour, direction, expected, randoms }) => {
    const random = vi.spyOn(Math, "random");
    randoms.forEach((value) => random.mockReturnValueOnce(value));

    __testResetSpawnTimer();
    spawnCars(mockState, mockMapConfig, 1);

    expect(mockState.cars).toHaveLength(1);
    expect(typeof mockState.cars[0]?.id).toBe("number");
    expect(mockState.cars[0]).toMatchObject({
      angle: ANGLE[direction],
      colour,
      destination: { avenueIndex: 5, streetIndex: 5 },
      length: 8,
      speed: 2.123,
      turning: { isDecisionMade: false, isTurning: false, turnProgressAngle: 0 },
      width: CAR_WIDTH,
      ...expected(mockMapConfig),
    });
  });
});
