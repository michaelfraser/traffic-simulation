import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";

import { ANGLE } from "../../src/cars/spawn";

export const mockState: State = {
  avenuesX: new Float32Array([100, 200, 300]),
  cars: [],
  intersections: [],
  lightPhase: 0,
  lightTimer: 0,
  streetsY: new Float32Array([100, 200, 300]),
};

export const mockMapConfig = {
  avenueWidth: 40,
  bounds: {
    maxX: 984,
    maxY: 968,
    minX: 16,
    minY: 32,
  },
  cols: 3,
  halfAve: 10,
  halfSt: 10,
  padding: 30,
  rows: 3,
  streetWidth: 20,
  worldHeight: 1000,
  worldWidth: 1000,
} as MapConfig;

export const mockCar: Car = {
  angle: ANGLE.east,
  avenueIndex: 0,
  colour: "#000",
  destination: { avenueIndex: 5, streetIndex: 0 },
  id: 1,
  length: 8,
  speed: 2,
  streetIndex: 1,
  turning: {
    isDecisionMade: false,
    isTurning: false,
    turnProgressAngle: 0,
  },
  width: 4,
  x: 100,
  y: 100,
};
