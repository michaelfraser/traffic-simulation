import type { Car, State } from "../state";
import type { ChangeLaneScheduler, LaneDeltaByHeading } from "./car.types";
import type { ChangeLaneTracker } from "./change-lane-tracker";

import { HeadingNotFoundError } from "../errors/errors";
import { assertTurningDirection, getIntersectionA } from "../utils/utils";
import { pruneDespawnedCars } from "./change-lane-scheduler";
import { findCarAhead } from "./find-car-ahead";
import { getLaneCentrePosition } from "./lane-centre-position";
import { HEADING } from "./spawn";

export const LANE_CHANGE_TICKS = 20;
export const LANE_CHANGE_COOLDOWN_TICKS = 10;
export const PRUNE_INTERVAL_TICKS = 500;

const MAX_NEW_EVALUATIONS_PER_TICK = 32;
const LANE_DELTA_BY_HEADING: LaneDeltaByHeading = {
  [HEADING.east]: { axis: "y", direction: -1 },
  [HEADING.north]: { axis: "x", direction: 1 },
  [HEADING.south]: { axis: "x", direction: -1 },
  [HEADING.west]: { axis: "y", direction: 1 },
};
const DEFAULT_LOOKAHEAD_DISTANCE = 30;
const DEFAULT_SIDE_CLEARANCE_BEHIND = 15;
const DEFAULT_SIDE_CLEARANCE_AHEAD = 15;
const LOOKAHEAD_SECONDS = 2;


export function stepLaneChanges(
  state: State,
  scheduler: ChangeLaneScheduler,
  tracker: ChangeLaneTracker
): void {
  scheduler.tick += 1;

  if (scheduler.tick % PRUNE_INTERVAL_TICKS === 0) {
    pruneDespawnedCars(state, scheduler);
  }

  for (const [carId, active] of scheduler.activeByCarId) {
    const car = state.carsById.get(carId);
    if (!car || car.turning.isTurning || assertTurningDirection(car.turning.direction)) {
      scheduler.activeByCarId.delete(carId);
      continue;
    }

    const nextProgress = Math.min(1, active.progress + 1 / LANE_CHANGE_TICKS);
    active.progress = nextProgress;
    car[active.axis] = active.startCoord + (active.targetCoord - active.startCoord) * nextProgress;

    if (nextProgress >= 1) {
      car.laneIndex = active.targetLaneIndex;
      scheduler.activeByCarId.delete(carId);
      scheduler.cooldownUntilTick.set(carId, scheduler.tick + LANE_CHANGE_COOLDOWN_TICKS);

      tracker.trackComplete(carId, scheduler.tick);
    }
  }

  const carCount = state.cars.length;
  if (carCount === 0) {
    scheduler.evalCursor = 0;
    return;
  }

  const budget = Math.min(carCount, MAX_NEW_EVALUATIONS_PER_TICK);
  for (let i = 0; i < budget; i++) {
    const index = (scheduler.evalCursor + i) % carCount;
    const car = state.cars[index];
    if (!car || car.turning.isTurning || assertTurningDirection(car.turning.direction)) continue;
    if (scheduler.activeByCarId.has(car.id)) continue;
    if (car.speed === 0) continue;

    const cooldownUntil = scheduler.cooldownUntilTick.get(car.id);
    if (cooldownUntil !== undefined && scheduler.tick < cooldownUntil) continue;

    const headingConfig = LANE_DELTA_BY_HEADING[car.angle];
    if (!headingConfig) continue;

    let targetLaneIndex;

    switch (car.laneIndex) {
      case 0: {
        targetLaneIndex = 1;
        break;
      }
      case 1: {
        targetLaneIndex = 0;
        break;
      }
      default:
        throw new Error(`Invalid Lane Index [${String(car.laneIndex)}]`);
    }

    if (!toChangeLane(state, scheduler, car, targetLaneIndex)) continue;

    const startCoord = car[headingConfig.axis];
    const targetCoord = getLaneCentrePosition(
      getIntersectionA(state, car),
      car.angle,
      headingConfig,
      targetLaneIndex
    );

    scheduler.activeByCarId.set(car.id, {
      axis: headingConfig.axis,
      carId: car.id,
      fromLaneIndex: car.laneIndex,
      progress: 0,
      remainingTicks: LANE_CHANGE_TICKS,
      startCoord,
      targetCoord,
      targetLaneIndex,
    });

    tracker.trackStart({
      axis: headingConfig.axis,
      carId: car.id,
      fromLaneIndex: car.laneIndex,
      startCoord: startCoord,
      startTick: scheduler.tick,
      status: "active",
      targetCoord: targetCoord,
      targetLaneIndex: targetLaneIndex,
    });

    scheduler.evalCursor = (scheduler.evalCursor + budget) % carCount;
  }
}

function getAxisDelta(car: Car, other: Car): number {
  switch (car.angle) {
    case HEADING.east:
      return other.x - car.x; // positive = ahead
    case HEADING.north:
      return car.y - other.y;
    case HEADING.south:
      return other.y - car.y;
    case HEADING.west:
      return car.x - other.x;
    default:
      throw new HeadingNotFoundError(car.angle);
  }
}

function hasBlockingLeadCar(
  state: State,
  car: Car,
  lookAheadDistance = DEFAULT_LOOKAHEAD_DISTANCE
): boolean {
  const carAhead = findCarAhead(state.cars, car);

  if (!carAhead) {
    return false;
  }

  const { car: other, gap } = carAhead;

  if (gap > 0 && gap < lookAheadDistance && other.speed < car.speed) {
    return true;
  }

  return false;
}

// function hasBlockingLeadCar(
//   state: State,
//   car: Car,
//   lookaheadDistance = DEFAULT_LOOKAHEAD_DISTANCE
// ): boolean {
//   for (const other of state.cars) {
//     if (other.id === car.id) continue;
//     if (other.laneIndex !== car.laneIndex || other.angle !== car.angle) continue;

//     const delta = getAxisDelta(car, other);
//     if (delta > 0 && delta < lookaheadDistance && other.speed < car.speed) {
//       return true;
//     }
//   }

//   return false;
// }

function isInTargetLaneOrMergingIntoIt(
  other: Car,
  targetLaneIndex: number,
  scheduler: ChangeLaneScheduler
): boolean {
  if (other.laneIndex === targetLaneIndex) {
    return true;
  }

  const active = scheduler.activeByCarId.get(other.id);
  return active?.targetLaneIndex === targetLaneIndex;
}

function isTargetLaneSpaceClear(
  state: State,
  scheduler: ChangeLaneScheduler,
  car: Car,
  targetLaneIndex: number,
  clearanceBehind = DEFAULT_SIDE_CLEARANCE_BEHIND,
  clearanceAhead = DEFAULT_SIDE_CLEARANCE_AHEAD
): boolean {
  for (const other of state.cars) {
    if (other.id === car.id || other.angle !== car.angle) {
      continue;
    }

    if (!isInTargetLaneOrMergingIntoIt(other, targetLaneIndex, scheduler)) {
      continue;
    }

    const delta = getAxisDelta(car, other);

    // Account for both vehicles' lengths so bumper-to-bumper overlap is rejected.
    const halfLengths = (car.length + other.length) / 2;
    const isAhead = delta >= 0;
    const bumperGap = Math.abs(delta) - halfLengths;

    const closingSpeed = isAhead ? car.speed - other.speed : other.speed - car.speed;

    const baseClearance = isAhead ? clearanceAhead : clearanceBehind;
    const extraClearance = Math.max(0, closingSpeed) * LOOKAHEAD_SECONDS;

    if (bumperGap < baseClearance + extraClearance) {
      return false;
    }
  }

  return true;
}

function toChangeLane(
  state: State,
  scheduler: ChangeLaneScheduler,
  car: Car,
  targetLaneIndex: number
): boolean {
  return (
    hasBlockingLeadCar(state, car) && isTargetLaneSpaceClear(state, scheduler, car, targetLaneIndex)
  );
}
