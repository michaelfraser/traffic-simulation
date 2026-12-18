import type { MapConfig } from "../../src/config";
import type { Car, Intersection, State } from "../../src/state";

import { ANGLE } from "../../src/cars/spawn";
import { TurningDirection } from "../../src/state";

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
    maxX: 340,
    maxY: 340,
    minX: 16,
    minY: 16,
  },
  cols: 3,
  halfAve: 20,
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
    direction: TurningDirection.DEFAULT,
    isDecisionMade: false,
    isTurning: false,
    turnProgressAngle: 0,
  },
  width: 4,
  x: 100,
  y: 100,
};

export const mockIntersections: Intersection[][] = [
  [
    {
      duration: 300,
      isAvenueGreen: true,
      stopLine: {
        "0": { position: 80 },
        "90": { position: 90 },
        "180": { position: 120 },
        "270": { position: 110 },
      },
      timer: 56,
      turningPoints: {
        LEFT: {
          "0": { x: 113, y: 110 },
          "90": { x: 108, y: 95 },
          "180": { x: 123, y: 90 },
          "270": { x: 103, y: 105 },
        },
        RIGHT: {
          "0": { x: 85, y: 90 },
          "90": { x: 115, y: 95 },
          "180": { x: 113, y: 110 },
          "270": { x: 85, y: 105 },
        },
      },
      turnZone: {
        "0": { position: 66 },
        "90": { position: 66 },
        "180": { position: 160 },
        "270": { position: 160 },
      },
      x: 100,
      y: 100,
    },
    {
      duration: 300,
      isAvenueGreen: false,
      stopLine: {
        "0": { position: 80 },
        "90": { position: 190 },
        "180": { position: 120 },
        "270": { position: 210 },
      },
      timer: 35,
      turningPoints: {
        LEFT: {
          "0": { x: 113, y: 210 },
          "90": { x: 108, y: 195 },
          "180": { x: 123, y: 190 },
          "270": { x: 103, y: 205 },
        },
        RIGHT: {
          "0": { x: 85, y: 190 },
          "90": { x: 115, y: 195 },
          "180": { x: 113, y: 210 },
          "270": { x: 85, y: 205 },
        },
      },
      turnZone: {
        "0": { position: 66 },
        "90": { position: 126 },
        "180": { position: 160 },
        "270": { position: 284 },
      },
      x: 100,
      y: 200,
    },
    {
      duration: 300,
      isAvenueGreen: true,
      stopLine: {
        "0": { position: 80 },
        "90": { position: 290 },
        "180": { position: 120 },
        "270": { position: 310 },
      },
      timer: 276,
      turningPoints: {
        LEFT: {
          "0": { x: 113, y: 310 },
          "90": { x: 108, y: 295 },
          "180": { x: 123, y: 290 },
          "270": { x: 103, y: 305 },
        },
        RIGHT: {
          "0": { x: 85, y: 290 },
          "90": { x: 115, y: 295 },
          "180": { x: 113, y: 310 },
          "270": { x: 85, y: 305 },
        },
      },
      turnZone: {
        "0": { position: 66 },
        "90": { position: 260 },
        "180": { position: 160 },
        "270": { position: 324 },
      },
      x: 100,
      y: 300,
    },
  ],
  [
    {
      duration: 300,
      isAvenueGreen: false,
      stopLine: {
        "0": { position: 180 },
        "90": { position: 90 },
        "180": { position: 220 },
        "270": { position: 110 },
      },
      timer: 249,
      turningPoints: {
        LEFT: {
          "0": { x: 213, y: 110 },
          "90": { x: 208, y: 95 },
          "180": { x: 223, y: 90 },
          "270": { x: 203, y: 105 },
        },
        RIGHT: {
          "0": { x: 185, y: 90 },
          "90": { x: 215, y: 95 },
          "180": { x: 213, y: 110 },
          "270": { x: 185, y: 105 },
        },
      },
      turnZone: {
        "0": { position: 126 },
        "90": { position: 66 },
        "180": { position: 284 },
        "270": { position: 160 },
      },
      x: 200,
      y: 100,
    },
    {
      duration: 300,
      isAvenueGreen: true,
      stopLine: {
        "0": { position: 180 },
        "90": { position: 190 },
        "180": { position: 220 },
        "270": { position: 210 },
      },
      timer: 29,
      turningPoints: {
        LEFT: {
          "0": { x: 213, y: 210 },
          "90": { x: 208, y: 195 },
          "180": { x: 223, y: 190 },
          "270": { x: 203, y: 205 },
        },
        RIGHT: {
          "0": { x: 185, y: 190 },
          "90": { x: 215, y: 195 },
          "180": { x: 213, y: 210 },
          "270": { x: 185, y: 205 },
        },
      },
      turnZone: {
        "0": { position: 126 },
        "90": { position: 126 },
        "180": { position: 284 },
        "270": { position: 284 },
      },
      x: 200,
      y: 200,
    },
    {
      duration: 300,
      isAvenueGreen: false,
      stopLine: {
        "0": { position: 180 },
        "90": { position: 290 },
        "180": { position: 220 },
        "270": { position: 310 },
      },
      timer: 98,
      turningPoints: {
        LEFT: {
          "0": { x: 213, y: 310 },
          "90": { x: 208, y: 295 },
          "180": { x: 223, y: 290 },
          "270": { x: 203, y: 305 },
        },
        RIGHT: {
          "0": { x: 185, y: 290 },
          "90": { x: 215, y: 295 },
          "180": { x: 213, y: 310 },
          "270": { x: 185, y: 305 },
        },
      },
      turnZone: {
        "0": { position: 126 },
        "90": { position: 260 },
        "180": { position: 284 },
        "270": { position: 324 },
      },
      x: 200,
      y: 300,
    },
  ],
  [
    {
      duration: 300,
      isAvenueGreen: true,
      stopLine: {
        "0": { position: 280 },
        "90": { position: 90 },
        "180": { position: 320 },
        "270": { position: 110 },
      },
      timer: 100,
      turningPoints: {
        LEFT: {
          "0": { x: 313, y: 110 },
          "90": { x: 308, y: 95 },
          "180": { x: 323, y: 90 },
          "270": { x: 303, y: 105 },
        },
        RIGHT: {
          "0": { x: 285, y: 90 },
          "90": { x: 315, y: 95 },
          "180": { x: 313, y: 110 },
          "270": { x: 285, y: 105 },
        },
      },
      turnZone: {
        "0": { position: 260 },
        "90": { position: 66 },
        "180": { position: 324 },
        "270": { position: 160 },
      },
      x: 300,
      y: 100,
    },
    {
      duration: 300,
      isAvenueGreen: false,
      stopLine: {
        "0": { position: 280 },
        "90": { position: 190 },
        "180": { position: 320 },
        "270": { position: 210 },
      },
      timer: 167,
      turningPoints: {
        LEFT: {
          "0": { x: 313, y: 210 },
          "90": { x: 308, y: 195 },
          "180": { x: 323, y: 190 },
          "270": { x: 303, y: 205 },
        },
        RIGHT: {
          "0": { x: 285, y: 190 },
          "90": { x: 315, y: 195 },
          "180": { x: 313, y: 210 },
          "270": { x: 285, y: 205 },
        },
      },
      turnZone: {
        "0": { position: 260 },
        "90": { position: 126 },
        "180": { position: 324 },
        "270": { position: 284 },
      },
      x: 300,
      y: 200,
    },
    {
      duration: 300,
      isAvenueGreen: true,
      stopLine: {
        "0": { position: 280 },
        "90": { position: 290 },
        "180": { position: 320 },
        "270": { position: 310 },
      },
      timer: 233,
      turningPoints: {
        LEFT: {
          "0": { x: 313, y: 310 },
          "90": { x: 308, y: 295 },
          "180": { x: 323, y: 290 },
          "270": { x: 303, y: 305 },
        },
        RIGHT: {
          "0": { x: 285, y: 290 },
          "90": { x: 315, y: 295 },
          "180": { x: 313, y: 310 },
          "270": { x: 285, y: 305 },
        },
      },
      turnZone: {
        "0": { position: 260 },
        "90": { position: 260 },
        "180": { position: 324 },
        "270": { position: 324 },
      },
      x: 300,
      y: 300,
    },
  ],
];
