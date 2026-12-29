import type { State } from "../state";
import type { ChangeLaneScheduler } from "./car.types";

export function createChangeLaneScheduler(): ChangeLaneScheduler {
  return {
    activeByCarId: new Map(),
    cooldownUntilTick: new Map(),
    evalCursor: 0,
    tick: 0,
  };
}

/**
 * Removes scheduler entries for cars no longer present in `state.carsById`
 * and optionally drops cooldown deadlines that have already passed.
 */
export function pruneDespawnedCars(
  state: State,
  scheduler: ChangeLaneScheduler,
  options?: { pruneExpiredCooldowns?: boolean }
): number {
  let removed = 0;

  for (const carId of scheduler.activeByCarId.keys()) {
    if (!state.carsById.has(carId)) {
      scheduler.activeByCarId.delete(carId);
      removed += 1;
    }
  }

  const pruneExpired = options?.pruneExpiredCooldowns ?? true;
  for (const [carId, deadlineTick] of scheduler.cooldownUntilTick) {
    const isDespawned = !state.carsById.has(carId);
    const isExpired = pruneExpired && deadlineTick <= scheduler.tick;

    if (isDespawned || isExpired) {
      scheduler.cooldownUntilTick.delete(carId);
      removed += 1;
    }
  }

  if (state.cars.length === 0) {
    scheduler.evalCursor = 0;
  } else if (scheduler.evalCursor >= state.cars.length) {
    scheduler.evalCursor %= state.cars.length;
  }

  return removed;
}
