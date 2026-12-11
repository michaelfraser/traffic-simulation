import type { MapConfig } from "../../src/config";
import type { Car, Intersection, State } from "../../src/state";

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

export const mockIntersections: Intersection[][] = [
  // x = 100
  [
    {
      duration: 300,
      isAvenueGreen: true,
      timer: 239,
      x: 100,
      y: 100,
    },
    {
      duration: 300,
      isAvenueGreen: false,
      timer: 99,
      x: 100,
      y: 200,
    },
    {
      duration: 300,
      isAvenueGreen: true,
      timer: 187,
      x: 100,
      y: 300,
    },
  ],
  // x = 200
  [
    {
      duration: 300,
      isAvenueGreen: false,
      timer: 40,
      x: 200,
      y: 100,
    },
    {
      duration: 300,
      isAvenueGreen: true,
      timer: 84,
      x: 200,
      y: 200,
    },
    {
      duration: 300,
      isAvenueGreen: false,
      timer: 199,
      x: 200,
      y: 300,
    },
  ],
  // x = 300
  [
    {
      duration: 300,
      isAvenueGreen: true,
      timer: 95,
      x: 300,
      y: 100,
    },
    {
      duration: 300,
      isAvenueGreen: false,
      timer: 117,
      x: 300,
      y: 200,
    },
    {
      duration: 300,
      isAvenueGreen: true,
      timer: 188,
      x: 300,
      y: 300,
    },
  ],
];
