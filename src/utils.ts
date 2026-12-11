import { ANGLE, type Road } from "./cars/spawn";
import { IntersectionNotFoundError } from "./errors/errors";
import { type State, TurningDirection } from "./state";

export function getRandomAvenue(avenues: Float32Array): Road {
  return getRandomRoad(avenues);
}

export function getRandomStreet(streets: Float32Array): Road {
  return getRandomRoad(streets);
}

export function getRoadValue(roads: Float32Array, index: number): number {
  const road = roads[index];
  if (road === undefined) {
    throw new Error(`Invalid Road Index: ${index}`);
  }
  return road;
}

export function getSign(direction: TurningDirection): number {
  return direction === TurningDirection.RIGHT ? -1 : 1;
}

export function isAvenueTrafficLightGreen(state: State, avenueIndex: number, streetIndex: number): boolean {
  const intersection = state.intersections[avenueIndex]?.[streetIndex];

  if (intersection) return intersection.isAvenueGreen;

  throw new IntersectionNotFoundError(avenueIndex, streetIndex);
}

export function isOnAvenue(angle: number): boolean {
  return angle === ANGLE.north || angle === ANGLE.south;
}
export function isTravellingEast(index: number): boolean {
  return (index + 1) % 2 === 0;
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

function getRandomRoad(roads: Float32Array): Road {
  const randomIndex = Math.floor(Math.random() * roads.length);
  const value = getRoadValue(roads, randomIndex);

  return { index: randomIndex, value: value };
}
