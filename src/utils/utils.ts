import type { AngleValue, Heading, Road } from "../cars/spawn";
import type { Car, Intersection, State } from "../state";

import { HEADING } from "../cars/spawn";
import { IntersectionNotFoundError } from "../errors/errors";
import { TurningDirection } from "../state";
import { random } from "./random";

export type CarId = Car["id"];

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

export function getIntersectionA(state: State, car: Car) {
 return getIntersection(state, car.avenueIndex, car.streetIndex)
}

export function getNewAngle(
  turningDirection: TurningDirection,
  currentOrientation: AngleValue
): AngleValue {
  const delta = turningDirection === TurningDirection.LEFT ? 90 : -90;

  // +360 keeps the result non-negative before applying the mod ulo
  return ((currentOrientation + delta + 360) % 360) as AngleValue;
}

export function getRandomRoad(roads: Float32Array): Road {
  const randomIndex = Math.floor(random() * roads.length);
  const value = getRoadValue(roads, randomIndex);

  return { index: randomIndex, value: value };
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

/** is the car travelling on an avenue */
export function isOnAvenue(angle: number): boolean {
  return angle === HEADING.north || angle === HEADING.south;
}

/** is the car travelling in a positive cartesian direction */
export function isPositiveDirection(angle: Heading): boolean {
  return angle === HEADING.north || angle === HEADING.east;
}

export function isRandomChoice(): boolean {
  return random() < 0.5;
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

export function normalize(deg: number) {
  return ((deg % 360) + 360) % 360;
}
