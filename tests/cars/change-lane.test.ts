import type { ChangeLaneScheduler } from "../../src/cars/car.types";
import type { Car, State } from "../../src/state";
import type * as Utils from "../../src/utils/utils";

import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  LANE_CHANGE_COOLDOWN_TICKS,
  LANE_CHANGE_TICKS,
  stepLaneChanges,
} from "../../src/cars/change-lane";
import { pruneDespawnedCars } from "../../src/cars/change-lane-scheduler";
import { ChangeLaneTracker } from "../../src/cars/change-lane-tracker";
import { LANE_WIDTH } from "../../src/config";
import { createTurningLeft } from "../../src/state";
import { makeCar } from "../utils";
import { mockState as mockStateDefault } from "./mocks";

vi.mock("../../src/utils/utils", async (importOriginal) => {
  const actual = await importOriginal<typeof Utils>();

  return {
    ...actual,
    getIntersectionA: vi.fn(() => ({ x: 0, y: 0 })),
  };
});

vi.mock("../../src/cars/lane-centre-position", () => ({
  getLaneCentrePosition: vi.fn((_intersection, _angle, headingConfig, targetLaneIndex) => {
    // Return a predictable target coordinate based on lane index and direction
    return targetLaneIndex === 1 ? 10 : 0;
  }),
}));

vi.mock("../../src/cars/change-lane-scheduler", () => ({
  pruneDespawnedCars: vi.fn(),
}));

describe("stepLaneChanges", () => {
  let mockState: State;
  let scheduler: ChangeLaneScheduler;
  let mockTracker: ChangeLaneTracker;

  function spawn(car: Car): Car {
    mockState.cars.push(car);
    mockState.carsById.set(car.id, car);
    return car;
  }

  function createScheduler(overrides: Partial<ChangeLaneScheduler> = {}): ChangeLaneScheduler {
    return {
      activeByCarId: new Map(),
      cooldownUntilTick: new Map(),
      evalCursor: 0,
      tick: 0,
      ...overrides,
    };
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mockState = { ...mockStateDefault, cars: [], carsById: new Map() };
    scheduler = createScheduler();
    mockTracker = new ChangeLaneTracker();
  });

  const sut = () => {
    stepLaneChanges(mockState, scheduler, mockTracker);
  };

  it("does not initiate a lane change from lane 0 to 1 if there is no blocking lead car", () => {
    const car = spawn(makeCar({ laneIndex: 0 }));

    sut();

    expect(scheduler.activeByCarId.has(car.id)).toBe(false);
    expect(car.laneIndex).toBe(0);
  });

  it("initiates a lane change from lane 0 to 1 when there is a slower blocking lead car and target lane is clear", () => {
    const car = spawn(makeCar({ laneIndex: 0, speed: 15, x: 0, y: 0 }));
    const _lead = spawn(makeCar({ laneIndex: 0, speed: 5, x: 10, y: 0 }));

    sut();

    expect(scheduler.activeByCarId.has(car.id)).toBe(true);
    const active = scheduler.activeByCarId.get(car.id);
    expect(active?.targetLaneIndex).toBe(1);
    expect(active?.fromLaneIndex).toBe(0);
  });

  it("does not initiate a lane change from lane 1 to lane 0", () => {
    const car = spawn(makeCar({ laneIndex: 1, speed: 5, x: 0, y: 0 }));
    const _lead = spawn(makeCar({ laneIndex: 1, speed: 15, x: 10, y: 0 }));

    sut();

    expect(scheduler.activeByCarId.has(car.id)).toBe(false);
    expect(car.laneIndex).toBe(1);
  });

  it("should not process an invalid lane index", () => {
    const _car = spawn(makeCar({ laneIndex: 999 }));
    expect(() => {
      sut();
    }).toThrow("Invalid Lane Index [999]");
  });

  it("progresses active lane changes over ticks and completes them at LANE_CHANGE_TICKS", () => {
    const car = spawn(makeCar({ laneIndex: 0, speed: 15, x: 0, y: 0 }));

    // Manually insert active lane change to test tick progression
    scheduler.activeByCarId.set(car.id, {
      axis: "y",
      carId: car.id,
      fromLaneIndex: 0,
      progress: 0,
      remainingTicks: LANE_CHANGE_TICKS,
      startCoord: 0,
      targetCoord: LANE_WIDTH,
      targetLaneIndex: 1,
    });

    // Step through all ticks
    for (let i = 0; i < LANE_CHANGE_TICKS; i++) {
      sut();
    }

    expect(car.laneIndex).toBe(1);
    expect(scheduler.activeByCarId.has(car.id)).toBe(false);
    expect(scheduler.cooldownUntilTick.get(car.id)).toBe(
      scheduler.tick + LANE_CHANGE_COOLDOWN_TICKS
    );
  });

  it("should remove invalid cars from the scheduler", () => {
    spawn(makeCar({ id: 100, laneIndex: 1, speed: 15, turning: createTurningLeft(true) }));

    scheduler.activeByCarId.set(999, {
      axis: "y",
      carId: 999,
      fromLaneIndex: 0,
      progress: 0,
      remainingTicks: LANE_CHANGE_TICKS,
      startCoord: 0,
      targetCoord: LANE_WIDTH,
      targetLaneIndex: 1,
    });

    scheduler.activeByCarId.set(100, {
      axis: "y",
      carId: 100,
      fromLaneIndex: 0,
      progress: 0,
      remainingTicks: LANE_CHANGE_TICKS,
      startCoord: 0,
      targetCoord: LANE_WIDTH,
      targetLaneIndex: 1,
    });

    sut();
    expect(scheduler.activeByCarId.has(999)).toBe(false);
    expect(scheduler.activeByCarId.has(100)).toBe(false);
  });

  it("should set the evalCursor to 0", () => {
    scheduler.evalCursor = 100;

    sut();
    expect(scheduler.evalCursor).toBe(0);
  });

  it("respects cooldown ticks after a lane change completes", () => {
    const car = spawn(makeCar({ laneIndex: 1, speed: 15 }));

    scheduler.cooldownUntilTick.set(car.id, 50);
    scheduler.tick = 25;

    // Try to evaluate lane change while under cooldown
    sut();
    expect(scheduler.activeByCarId.has(car.id)).toBe(false);
  });

  it("should prune despawned cars", () => {
    vi.mocked(pruneDespawnedCars).mockReturnValue(1);

    const car = spawn(makeCar({ laneIndex: 1, speed: 15 }));

    scheduler.cooldownUntilTick.set(car.id, 50);
    scheduler.tick = 499;

    sut();

    expect(pruneDespawnedCars).toHaveBeenCalledWith(mockState, scheduler);
  });

  it("does not initiate a lane change when a car is turning", () => {
    const _lead = spawn(makeCar({ laneIndex: 0, speed: 5, x: 10, y: 0 }));
    const car = spawn(makeCar({ laneIndex: 0, speed: 15, turning: createTurningLeft(), x: 0, y: 0 }));

    sut();

    expect(scheduler.activeByCarId.has(car.id)).toBe(false);
    expect(car.laneIndex).toBe(0);
  });
});
