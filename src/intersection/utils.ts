import type { Car, Coordinate, Intersection } from "../state";

import { TurningDirection } from "../state";
import { normalize } from "../utils/utils";

export type CarId = Car["id"];

export interface Claim {
  carId: CarId;
  entered: boolean;
  movement: Movement;
}

export interface GeometryCache {
  conflicts: Map<string, boolean>;
  paths: Map<string, MovementPath>;
}

export interface Movement {
  direction: TurningDirection;
  heading: number;
  laneIndex: number;
}

export interface MovementPath {
  end: Coordinate;
  points: Coordinate[];
  start: Coordinate;
}

export type Vector = Coordinate;

export function directionOf(deg: number): Vector {
  const radians = (deg * Math.PI) / 180;
  return { x: Math.cos(radians), y: Math.sin(radians) };
}

export function exitHeading(movement: Movement) {
  return normalize(movement.heading + TURN_OFFSET[movement.direction]);
}

// Headings (y-up screen coords): 0 = east, 270 = south, 180 = west, 90 = north
export const TURN_OFFSET: Record<TurningDirection, number> = {
  [TurningDirection.DEFAULT]: 0,
  [TurningDirection.LEFT]: 90,
  [TurningDirection.RIGHT]: -90,
};

export const geometry = new WeakMap<Intersection, GeometryCache>();

