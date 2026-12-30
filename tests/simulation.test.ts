import { describe, expect, it } from 'vitest';

import { createChangeLaneScheduler } from '../src/cars/change-lane-scheduler';
import { ChangeLaneTracker } from '../src/cars/change-lane-tracker';
import { getSeedCars } from '../src/cars/seed';
import { seedRandom } from '../src/utils/random';
import { stepSimulation } from "../src/world/simulation";
import { mockMapConfig, mockState } from './mocks/simulation';

function runSimulation(seed: number) {
  seedRandom(seed);
  const state = structuredClone(mockState);
  state.cars = getSeedCars(state);
  const mapConfig = structuredClone(mockMapConfig);
  const changeLaneScheduler = createChangeLaneScheduler();
  const changeLaneTracker = new ChangeLaneTracker();

  for (let step = 0; step < 1000; step++) {
    stepSimulation(state, mapConfig, changeLaneScheduler, changeLaneTracker);
  }
  return state;
}

describe('stepSimulation', () => {
  it('gives the same result for the same seed', () => {
    expect(runSimulation(42)).toEqual(runSimulation(42));
  }, 40_000);

  it('never duplicates a car', () => {
    const { cars } = runSimulation(42);
    const uniqueIds = new Set(cars.map((car) => car.id));

    expect(cars.length).toBeGreaterThan(0);
    expect(uniqueIds.size).toBe(cars.length);
  });
});
