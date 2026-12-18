import type { AngleValue, Road } from "../cars/spawn";
import type { Intersection, State } from "../state";

import { ANGLE } from "../cars/spawn";
import { IntersectionNotFoundError } from "../errors/errors";
import { TurningDirection } from "../state";

export function assertTurningDirection(turningDirection: TurningDirection) {
  return turningDirection === TurningDirection.LEFT || turningDirection === TurningDirection.RIGHT;
}

export function getIntersection(
  state: State,
  avenueIndex: number,
  streetIndex: number
): Intersection {
  const intersection = state.intersections[avenueIndex]?.[streetIndex];

  if (intersection) {
    return intersection;
  }
  throw new IntersectionNotFoundError(avenueIndex, streetIndex);
}

export function getNewAngle(
  turningDirection: TurningDirection,
  currentOrientation: AngleValue
): AngleValue {
  const delta = turningDirection === TurningDirection.LEFT ? 90 : -90;

  // +360 keeps the result non-negative before applying the mod ulo
  return ((currentOrientation + delta + 360) % 360) as AngleValue;
}

// TODO: Remove instances
/**
 * @deprecated Use {@link getRandomRoad} instead
 * */
export function getRandomAvenue(avenues: Float32Array): Road {
  return getRandomRoad(avenues);
}

export function getRandomRoad(roads: Float32Array): Road {
  const randomIndex = Math.floor(Math.random() * roads.length);
  const value = getRoadValue(roads, randomIndex);

  return { index: randomIndex, value: value };
}

// TODO: Remove instances
/**
 * @deprecated Use {@link getRandomRoad} instead
 * */
export function getRandomStreet(streets: Float32Array): Road {
  return getRandomRoad(streets);
}

export function getRoadValue(roads: Float32Array, index: number): number {
  const road = roads[index];
  if (road === undefined) {
    throw new Error(`Invalid Road Index: ${String(index)}`);
  }
  return road;
}

export function getSign(direction: TurningDirection): number {
  return direction === TurningDirection.RIGHT ? -1 : 1;
}

export function isAvenueTrafficLightGreen(
  state: State,
  avenueIndex: number,
  streetIndex: number
): boolean {
  const intersection = getIntersection(state, avenueIndex, streetIndex);

  return intersection.isAvenueGreen;
}

export function isOnAvenue(angle: number): boolean {
  return angle === ANGLE.north || angle === ANGLE.south;
}

export function isRandomChoice(): boolean {
  return Math.random() < 0.5;
}

/** Is the direction of traffic on street (index) flowing east */
export function isTravellingEast(index: number): boolean {
  return (index) % 2 !== 0;
}

export function normaliseDecrement(value: number): number {
  if (value <= 0) {
    return 0;
  }
  return value - 1;
}


export function normaliseIncrement(value: number, limit: number): number {
  if (value >= limit) {
    return limit;
  }
  return value + 1;
}