import type { ChangeLaneScheduler } from "../../src/cars/car.types";
import type { Car, State } from "../../src/state";

import { beforeEach, describe, expect, it } from "vitest";

import { createChangeLaneScheduler, pruneDespawnedCars } from "../../src/cars/change-lane-scheduler";
import { makeCar } from "../utils";
import { mockIntersections, mockState as mockStateDefault } from "./mocks";

describe("createLaneChangeScheduler and pruneDespawnedCars", () => {
  let mockState: State;
  let scheduler: ChangeLaneScheduler;

  function spawn(car: Car): Car {
    mockState.cars.push(car);
    mockState.carsById.set(car.id, car);
    return car;
  }

  function despawn(carId: Car["id"]): void {
    mockState.cars = mockState.cars.filter((car) => car.id !== carId);
    mockState.carsById.delete(carId);
  }

  beforeEach(() => {
    mockState = {
      ...mockStateDefault,
      cars: [],
      carsById: new Map(),
      intersections: mockIntersections,
    };
    scheduler = createChangeLaneScheduler();
  });

  it("initialises an empty scheduler with zeroed tick and cursor", () => {
    expect(scheduler.activeByCarId.size).toBe(0);
    expect(scheduler.cooldownUntilTick.size).toBe(0);
    expect(scheduler.evalCursor).toBe(0);
    expect(scheduler.tick).toBe(0);
  });

  it("removes active lane changes and cooldowns for despawned cars while keeping live ones", () => {
    const liveCar = spawn(makeCar({ id: 1 }));
    const removedCar = spawn(makeCar({ id: 2 }));

    scheduler.tick = 50;
    scheduler.activeByCarId.set(liveCar.id, {
      axis: "y",
      carId: liveCar.id,
      fromLaneIndex: 0,
      progress: 0.5,
      remainingTicks: 10,
      startCoord: 100,
      targetCoord: 89,
      targetLaneIndex: 1,
    });
    scheduler.activeByCarId.set(removedCar.id, {
      axis: "y",
      carId: removedCar.id,
      fromLaneIndex: 0,
      progress: 0.25,
      remainingTicks: 15,
      startCoord: 100,
      targetCoord: 89,
      targetLaneIndex: 1,
    });
    scheduler.cooldownUntilTick.set(liveCar.id, 75);
    scheduler.cooldownUntilTick.set(removedCar.id, 90);

    despawn(removedCar.id);
    const removedCount = pruneDespawnedCars(mockState, scheduler);

    expect(removedCount).toBe(2);
    expect(scheduler.activeByCarId.has(removedCar.id)).toBe(false);
    expect(scheduler.cooldownUntilTick.has(removedCar.id)).toBe(false);
    expect(scheduler.activeByCarId.has(liveCar.id)).toBe(true);
    expect(scheduler.cooldownUntilTick.get(liveCar.id)).toBe(75);
  });

  it("prunes expired cooldowns for live cars when enabled, and resets evalCursor when empty", () => {
    const liveCar = spawn(makeCar({ id: 1 }));
    scheduler.tick = 100;
    scheduler.evalCursor = 9;
    scheduler.cooldownUntilTick.set(liveCar.id, 100); // expired at tick

    expect(pruneDespawnedCars(mockState, scheduler, { pruneExpiredCooldowns: true })).toBe(1);
    expect(scheduler.cooldownUntilTick.has(liveCar.id)).toBe(false);

    mockState.cars = [];
    mockState.carsById.clear();
    pruneDespawnedCars(mockState, scheduler);
    expect(scheduler.evalCursor).toBe(0);
  });
});