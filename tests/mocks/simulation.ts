import type { MapConfig } from "../../src/config";
import type { State } from "../../src/state";

export const mockMapConfig: MapConfig = {
  avenueSpacing: 160,
  avenueWidth: 44,
  bounds: { maxX: 922, maxY: 911, minX: -2, minY: 9 },
  cols: 6,
  halfAve: 22,
  halfSt: 11,
  padding: 60,
  rows: 6,
  streetSpacing: 160,
  streetWidth: 22,
  worldHeight: 1052,
  worldWidth: 1184,
};

export const mockState: State = {
  avenuesX: new Float32Array([60, 220, 380, 540, 700, 860]),
  cars: [],
  carsById: new Map(),
  intersections: [
    [
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 38,
          },
          "90": {
            position: 49,
          },
          "180": {
            position: 82,
          },
          "270": {
            position: 71,
          },
        },
        timer: 180,
        turningPoints: {
          LEFT: {
            "0": {
              x: 76.5,
              y: 71,
            },
            "90": {
              x: 60,
              y: 54.5,
            },
            "180": {
              x: 38,
              y: 49,
            },
            "270": {
              x: 62.5,
              y: 65.5,
            },
          },
          RIGHT: {
            "0": {
              x: 43.5,
              y: 49,
            },
            "90": {
              x: 76.5,
              y: 54.5,
            },
            "180": {
              x: 73.5,
              y: 71,
            },
            "270": {
              x: 43.5,
              y: 65.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 36,
          },
          "90": {
            position: 36,
          },
          "180": {
            position: 156,
          },
          "270": {
            position: 156,
          },
        },
        width: 44,
        x: 60,
        y: 60,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 38,
          },
          "90": {
            position: 209,
          },
          "180": {
            position: 82,
          },
          "270": {
            position: 231,
          },
        },
        timer: 134,
        turningPoints: {
          LEFT: {
            "0": {
              x: 76.5,
              y: 231,
            },
            "90": {
              x: 60,
              y: 214.5,
            },
            "180": {
              x: 38,
              y: 209,
            },
            "270": {
              x: 62.5,
              y: 225.5,
            },
          },
          RIGHT: {
            "0": {
              x: 43.5,
              y: 209,
            },
            "90": {
              x: 76.5,
              y: 214.5,
            },
            "180": {
              x: 73.5,
              y: 231,
            },
            "270": {
              x: 43.5,
              y: 225.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 36,
          },
          "90": {
            position: 132,
          },
          "180": {
            position: 156,
          },
          "270": {
            position: 316,
          },
        },
        width: 44,
        x: 60,
        y: 220,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 38,
          },
          "90": {
            position: 369,
          },
          "180": {
            position: 82,
          },
          "270": {
            position: 391,
          },
        },
        timer: 255,
        turningPoints: {
          LEFT: {
            "0": {
              x: 76.5,
              y: 391,
            },
            "90": {
              x: 60,
              y: 374.5,
            },
            "180": {
              x: 38,
              y: 369,
            },
            "270": {
              x: 62.5,
              y: 385.5,
            },
          },
          RIGHT: {
            "0": {
              x: 43.5,
              y: 369,
            },
            "90": {
              x: 76.5,
              y: 374.5,
            },
            "180": {
              x: 73.5,
              y: 391,
            },
            "270": {
              x: 43.5,
              y: 385.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 36,
          },
          "90": {
            position: 316,
          },
          "180": {
            position: 156,
          },
          "270": {
            position: 476,
          },
        },
        width: 44,
        x: 60,
        y: 380,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 38,
          },
          "90": {
            position: 529,
          },
          "180": {
            position: 82,
          },
          "270": {
            position: 551,
          },
        },
        timer: 200,
        turningPoints: {
          LEFT: {
            "0": {
              x: 76.5,
              y: 551,
            },
            "90": {
              x: 60,
              y: 534.5,
            },
            "180": {
              x: 38,
              y: 529,
            },
            "270": {
              x: 62.5,
              y: 545.5,
            },
          },
          RIGHT: {
            "0": {
              x: 43.5,
              y: 529,
            },
            "90": {
              x: 76.5,
              y: 534.5,
            },
            "180": {
              x: 73.5,
              y: 551,
            },
            "270": {
              x: 43.5,
              y: 545.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 36,
          },
          "90": {
            position: 476,
          },
          "180": {
            position: 156,
          },
          "270": {
            position: 636,
          },
        },
        width: 44,
        x: 60,
        y: 540,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 38,
          },
          "90": {
            position: 689,
          },
          "180": {
            position: 82,
          },
          "270": {
            position: 711,
          },
        },
        timer: 52,
        turningPoints: {
          LEFT: {
            "0": {
              x: 76.5,
              y: 711,
            },
            "90": {
              x: 60,
              y: 694.5,
            },
            "180": {
              x: 38,
              y: 689,
            },
            "270": {
              x: 62.5,
              y: 705.5,
            },
          },
          RIGHT: {
            "0": {
              x: 43.5,
              y: 689,
            },
            "90": {
              x: 76.5,
              y: 694.5,
            },
            "180": {
              x: 73.5,
              y: 711,
            },
            "270": {
              x: 43.5,
              y: 705.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 36,
          },
          "90": {
            position: 636,
          },
          "180": {
            position: 156,
          },
          "270": {
            position: 279,
          },
        },
        width: 44,
        x: 60,
        y: 700,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 38,
          },
          "90": {
            position: 849,
          },
          "180": {
            position: 82,
          },
          "270": {
            position: 871,
          },
        },
        timer: 157,
        turningPoints: {
          LEFT: {
            "0": {
              x: 76.5,
              y: 871,
            },
            "90": {
              x: 60,
              y: 854.5,
            },
            "180": {
              x: 38,
              y: 849,
            },
            "270": {
              x: 62.5,
              y: 865.5,
            },
          },
          RIGHT: {
            "0": {
              x: 43.5,
              y: 849,
            },
            "90": {
              x: 76.5,
              y: 854.5,
            },
            "180": {
              x: 73.5,
              y: 871,
            },
            "270": {
              x: 43.5,
              y: 865.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 36,
          },
          "90": {
            position: 796,
          },
          "180": {
            position: 156,
          },
          "270": {
            position: 343,
          },
        },
        width: 44,
        x: 60,
        y: 860,
      },
    ],
    [
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 198,
          },
          "90": {
            position: 49,
          },
          "180": {
            position: 242,
          },
          "270": {
            position: 71,
          },
        },
        timer: 81,
        turningPoints: {
          LEFT: {
            "0": {
              x: 236.5,
              y: 71,
            },
            "90": {
              x: 220,
              y: 54.5,
            },
            "180": {
              x: 198,
              y: 49,
            },
            "270": {
              x: 222.5,
              y: 65.5,
            },
          },
          RIGHT: {
            "0": {
              x: 203.5,
              y: 49,
            },
            "90": {
              x: 236.5,
              y: 54.5,
            },
            "180": {
              x: 233.5,
              y: 71,
            },
            "270": {
              x: 203.5,
              y: 65.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 132,
          },
          "90": {
            position: 36,
          },
          "180": {
            position: 316,
          },
          "270": {
            position: 156,
          },
        },
        width: 44,
        x: 220,
        y: 60,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 198,
          },
          "90": {
            position: 209,
          },
          "180": {
            position: 242,
          },
          "270": {
            position: 231,
          },
        },
        timer: 187,
        turningPoints: {
          LEFT: {
            "0": {
              x: 236.5,
              y: 231,
            },
            "90": {
              x: 220,
              y: 214.5,
            },
            "180": {
              x: 198,
              y: 209,
            },
            "270": {
              x: 222.5,
              y: 225.5,
            },
          },
          RIGHT: {
            "0": {
              x: 203.5,
              y: 209,
            },
            "90": {
              x: 236.5,
              y: 214.5,
            },
            "180": {
              x: 233.5,
              y: 231,
            },
            "270": {
              x: 203.5,
              y: 225.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 132,
          },
          "90": {
            position: 132,
          },
          "180": {
            position: 316,
          },
          "270": {
            position: 316,
          },
        },
        width: 44,
        x: 220,
        y: 220,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 198,
          },
          "90": {
            position: 369,
          },
          "180": {
            position: 242,
          },
          "270": {
            position: 391,
          },
        },
        timer: 259,
        turningPoints: {
          LEFT: {
            "0": {
              x: 236.5,
              y: 391,
            },
            "90": {
              x: 220,
              y: 374.5,
            },
            "180": {
              x: 198,
              y: 369,
            },
            "270": {
              x: 222.5,
              y: 385.5,
            },
          },
          RIGHT: {
            "0": {
              x: 203.5,
              y: 369,
            },
            "90": {
              x: 236.5,
              y: 374.5,
            },
            "180": {
              x: 233.5,
              y: 391,
            },
            "270": {
              x: 203.5,
              y: 385.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 132,
          },
          "90": {
            position: 316,
          },
          "180": {
            position: 316,
          },
          "270": {
            position: 476,
          },
        },
        width: 44,
        x: 220,
        y: 380,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 198,
          },
          "90": {
            position: 529,
          },
          "180": {
            position: 242,
          },
          "270": {
            position: 551,
          },
        },
        timer: 141,
        turningPoints: {
          LEFT: {
            "0": {
              x: 236.5,
              y: 551,
            },
            "90": {
              x: 220,
              y: 534.5,
            },
            "180": {
              x: 198,
              y: 529,
            },
            "270": {
              x: 222.5,
              y: 545.5,
            },
          },
          RIGHT: {
            "0": {
              x: 203.5,
              y: 529,
            },
            "90": {
              x: 236.5,
              y: 534.5,
            },
            "180": {
              x: 233.5,
              y: 551,
            },
            "270": {
              x: 203.5,
              y: 545.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 132,
          },
          "90": {
            position: 476,
          },
          "180": {
            position: 316,
          },
          "270": {
            position: 636,
          },
        },
        width: 44,
        x: 220,
        y: 540,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 198,
          },
          "90": {
            position: 689,
          },
          "180": {
            position: 242,
          },
          "270": {
            position: 711,
          },
        },
        timer: 74,
        turningPoints: {
          LEFT: {
            "0": {
              x: 236.5,
              y: 711,
            },
            "90": {
              x: 220,
              y: 694.5,
            },
            "180": {
              x: 198,
              y: 689,
            },
            "270": {
              x: 222.5,
              y: 705.5,
            },
          },
          RIGHT: {
            "0": {
              x: 203.5,
              y: 689,
            },
            "90": {
              x: 236.5,
              y: 694.5,
            },
            "180": {
              x: 233.5,
              y: 711,
            },
            "270": {
              x: 203.5,
              y: 705.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 132,
          },
          "90": {
            position: 636,
          },
          "180": {
            position: 316,
          },
          "270": {
            position: 279,
          },
        },
        width: 44,
        x: 220,
        y: 700,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 198,
          },
          "90": {
            position: 849,
          },
          "180": {
            position: 242,
          },
          "270": {
            position: 871,
          },
        },
        timer: 264,
        turningPoints: {
          LEFT: {
            "0": {
              x: 236.5,
              y: 871,
            },
            "90": {
              x: 220,
              y: 854.5,
            },
            "180": {
              x: 198,
              y: 849,
            },
            "270": {
              x: 222.5,
              y: 865.5,
            },
          },
          RIGHT: {
            "0": {
              x: 203.5,
              y: 849,
            },
            "90": {
              x: 236.5,
              y: 854.5,
            },
            "180": {
              x: 233.5,
              y: 871,
            },
            "270": {
              x: 203.5,
              y: 865.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 132,
          },
          "90": {
            position: 796,
          },
          "180": {
            position: 316,
          },
          "270": {
            position: 343,
          },
        },
        width: 44,
        x: 220,
        y: 860,
      },
    ],
    [
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 358,
          },
          "90": {
            position: 49,
          },
          "180": {
            position: 402,
          },
          "270": {
            position: 71,
          },
        },
        timer: 223,
        turningPoints: {
          LEFT: {
            "0": {
              x: 396.5,
              y: 71,
            },
            "90": {
              x: 380,
              y: 54.5,
            },
            "180": {
              x: 358,
              y: 49,
            },
            "270": {
              x: 382.5,
              y: 65.5,
            },
          },
          RIGHT: {
            "0": {
              x: 363.5,
              y: 49,
            },
            "90": {
              x: 396.5,
              y: 54.5,
            },
            "180": {
              x: 393.5,
              y: 71,
            },
            "270": {
              x: 363.5,
              y: 65.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 316,
          },
          "90": {
            position: 36,
          },
          "180": {
            position: 476,
          },
          "270": {
            position: 156,
          },
        },
        width: 44,
        x: 380,
        y: 60,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 358,
          },
          "90": {
            position: 209,
          },
          "180": {
            position: 402,
          },
          "270": {
            position: 231,
          },
        },
        timer: 92,
        turningPoints: {
          LEFT: {
            "0": {
              x: 396.5,
              y: 231,
            },
            "90": {
              x: 380,
              y: 214.5,
            },
            "180": {
              x: 358,
              y: 209,
            },
            "270": {
              x: 382.5,
              y: 225.5,
            },
          },
          RIGHT: {
            "0": {
              x: 363.5,
              y: 209,
            },
            "90": {
              x: 396.5,
              y: 214.5,
            },
            "180": {
              x: 393.5,
              y: 231,
            },
            "270": {
              x: 363.5,
              y: 225.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 316,
          },
          "90": {
            position: 132,
          },
          "180": {
            position: 476,
          },
          "270": {
            position: 316,
          },
        },
        width: 44,
        x: 380,
        y: 220,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 358,
          },
          "90": {
            position: 369,
          },
          "180": {
            position: 402,
          },
          "270": {
            position: 391,
          },
        },
        timer: 59,
        turningPoints: {
          LEFT: {
            "0": {
              x: 396.5,
              y: 391,
            },
            "90": {
              x: 380,
              y: 374.5,
            },
            "180": {
              x: 358,
              y: 369,
            },
            "270": {
              x: 382.5,
              y: 385.5,
            },
          },
          RIGHT: {
            "0": {
              x: 363.5,
              y: 369,
            },
            "90": {
              x: 396.5,
              y: 374.5,
            },
            "180": {
              x: 393.5,
              y: 391,
            },
            "270": {
              x: 363.5,
              y: 385.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 316,
          },
          "90": {
            position: 316,
          },
          "180": {
            position: 476,
          },
          "270": {
            position: 476,
          },
        },
        width: 44,
        x: 380,
        y: 380,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 358,
          },
          "90": {
            position: 529,
          },
          "180": {
            position: 402,
          },
          "270": {
            position: 551,
          },
        },
        timer: 150,
        turningPoints: {
          LEFT: {
            "0": {
              x: 396.5,
              y: 551,
            },
            "90": {
              x: 380,
              y: 534.5,
            },
            "180": {
              x: 358,
              y: 529,
            },
            "270": {
              x: 382.5,
              y: 545.5,
            },
          },
          RIGHT: {
            "0": {
              x: 363.5,
              y: 529,
            },
            "90": {
              x: 396.5,
              y: 534.5,
            },
            "180": {
              x: 393.5,
              y: 551,
            },
            "270": {
              x: 363.5,
              y: 545.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 316,
          },
          "90": {
            position: 476,
          },
          "180": {
            position: 476,
          },
          "270": {
            position: 636,
          },
        },
        width: 44,
        x: 380,
        y: 540,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 358,
          },
          "90": {
            position: 689,
          },
          "180": {
            position: 402,
          },
          "270": {
            position: 711,
          },
        },
        timer: 205,
        turningPoints: {
          LEFT: {
            "0": {
              x: 396.5,
              y: 711,
            },
            "90": {
              x: 380,
              y: 694.5,
            },
            "180": {
              x: 358,
              y: 689,
            },
            "270": {
              x: 382.5,
              y: 705.5,
            },
          },
          RIGHT: {
            "0": {
              x: 363.5,
              y: 689,
            },
            "90": {
              x: 396.5,
              y: 694.5,
            },
            "180": {
              x: 393.5,
              y: 711,
            },
            "270": {
              x: 363.5,
              y: 705.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 316,
          },
          "90": {
            position: 636,
          },
          "180": {
            position: 476,
          },
          "270": {
            position: 279,
          },
        },
        width: 44,
        x: 380,
        y: 700,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 358,
          },
          "90": {
            position: 849,
          },
          "180": {
            position: 402,
          },
          "270": {
            position: 871,
          },
        },
        timer: 183,
        turningPoints: {
          LEFT: {
            "0": {
              x: 396.5,
              y: 871,
            },
            "90": {
              x: 380,
              y: 854.5,
            },
            "180": {
              x: 358,
              y: 849,
            },
            "270": {
              x: 382.5,
              y: 865.5,
            },
          },
          RIGHT: {
            "0": {
              x: 363.5,
              y: 849,
            },
            "90": {
              x: 396.5,
              y: 854.5,
            },
            "180": {
              x: 393.5,
              y: 871,
            },
            "270": {
              x: 363.5,
              y: 865.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 316,
          },
          "90": {
            position: 796,
          },
          "180": {
            position: 476,
          },
          "270": {
            position: 343,
          },
        },
        width: 44,
        x: 380,
        y: 860,
      },
    ],
    [
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 518,
          },
          "90": {
            position: 49,
          },
          "180": {
            position: 562,
          },
          "270": {
            position: 71,
          },
        },
        timer: 1,
        turningPoints: {
          LEFT: {
            "0": {
              x: 556.5,
              y: 71,
            },
            "90": {
              x: 540,
              y: 54.5,
            },
            "180": {
              x: 518,
              y: 49,
            },
            "270": {
              x: 542.5,
              y: 65.5,
            },
          },
          RIGHT: {
            "0": {
              x: 523.5,
              y: 49,
            },
            "90": {
              x: 556.5,
              y: 54.5,
            },
            "180": {
              x: 553.5,
              y: 71,
            },
            "270": {
              x: 523.5,
              y: 65.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 476,
          },
          "90": {
            position: 36,
          },
          "180": {
            position: 636,
          },
          "270": {
            position: 156,
          },
        },
        width: 44,
        x: 540,
        y: 60,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 518,
          },
          "90": {
            position: 209,
          },
          "180": {
            position: 562,
          },
          "270": {
            position: 231,
          },
        },
        timer: 141,
        turningPoints: {
          LEFT: {
            "0": {
              x: 556.5,
              y: 231,
            },
            "90": {
              x: 540,
              y: 214.5,
            },
            "180": {
              x: 518,
              y: 209,
            },
            "270": {
              x: 542.5,
              y: 225.5,
            },
          },
          RIGHT: {
            "0": {
              x: 523.5,
              y: 209,
            },
            "90": {
              x: 556.5,
              y: 214.5,
            },
            "180": {
              x: 553.5,
              y: 231,
            },
            "270": {
              x: 523.5,
              y: 225.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 476,
          },
          "90": {
            position: 132,
          },
          "180": {
            position: 636,
          },
          "270": {
            position: 316,
          },
        },
        width: 44,
        x: 540,
        y: 220,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 518,
          },
          "90": {
            position: 369,
          },
          "180": {
            position: 562,
          },
          "270": {
            position: 391,
          },
        },
        timer: 251,
        turningPoints: {
          LEFT: {
            "0": {
              x: 556.5,
              y: 391,
            },
            "90": {
              x: 540,
              y: 374.5,
            },
            "180": {
              x: 518,
              y: 369,
            },
            "270": {
              x: 542.5,
              y: 385.5,
            },
          },
          RIGHT: {
            "0": {
              x: 523.5,
              y: 369,
            },
            "90": {
              x: 556.5,
              y: 374.5,
            },
            "180": {
              x: 553.5,
              y: 391,
            },
            "270": {
              x: 523.5,
              y: 385.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 476,
          },
          "90": {
            position: 316,
          },
          "180": {
            position: 636,
          },
          "270": {
            position: 476,
          },
        },
        width: 44,
        x: 540,
        y: 380,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 518,
          },
          "90": {
            position: 529,
          },
          "180": {
            position: 562,
          },
          "270": {
            position: 551,
          },
        },
        timer: 15,
        turningPoints: {
          LEFT: {
            "0": {
              x: 556.5,
              y: 551,
            },
            "90": {
              x: 540,
              y: 534.5,
            },
            "180": {
              x: 518,
              y: 529,
            },
            "270": {
              x: 542.5,
              y: 545.5,
            },
          },
          RIGHT: {
            "0": {
              x: 523.5,
              y: 529,
            },
            "90": {
              x: 556.5,
              y: 534.5,
            },
            "180": {
              x: 553.5,
              y: 551,
            },
            "270": {
              x: 523.5,
              y: 545.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 476,
          },
          "90": {
            position: 476,
          },
          "180": {
            position: 636,
          },
          "270": {
            position: 636,
          },
        },
        width: 44,
        x: 540,
        y: 540,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 518,
          },
          "90": {
            position: 689,
          },
          "180": {
            position: 562,
          },
          "270": {
            position: 711,
          },
        },
        timer: 177,
        turningPoints: {
          LEFT: {
            "0": {
              x: 556.5,
              y: 711,
            },
            "90": {
              x: 540,
              y: 694.5,
            },
            "180": {
              x: 518,
              y: 689,
            },
            "270": {
              x: 542.5,
              y: 705.5,
            },
          },
          RIGHT: {
            "0": {
              x: 523.5,
              y: 689,
            },
            "90": {
              x: 556.5,
              y: 694.5,
            },
            "180": {
              x: 553.5,
              y: 711,
            },
            "270": {
              x: 523.5,
              y: 705.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 476,
          },
          "90": {
            position: 636,
          },
          "180": {
            position: 636,
          },
          "270": {
            position: 279,
          },
        },
        width: 44,
        x: 540,
        y: 700,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 518,
          },
          "90": {
            position: 849,
          },
          "180": {
            position: 562,
          },
          "270": {
            position: 871,
          },
        },
        timer: 9,
        turningPoints: {
          LEFT: {
            "0": {
              x: 556.5,
              y: 871,
            },
            "90": {
              x: 540,
              y: 854.5,
            },
            "180": {
              x: 518,
              y: 849,
            },
            "270": {
              x: 542.5,
              y: 865.5,
            },
          },
          RIGHT: {
            "0": {
              x: 523.5,
              y: 849,
            },
            "90": {
              x: 556.5,
              y: 854.5,
            },
            "180": {
              x: 553.5,
              y: 871,
            },
            "270": {
              x: 523.5,
              y: 865.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 476,
          },
          "90": {
            position: 796,
          },
          "180": {
            position: 636,
          },
          "270": {
            position: 343,
          },
        },
        width: 44,
        x: 540,
        y: 860,
      },
    ],
    [
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 678,
          },
          "90": {
            position: 49,
          },
          "180": {
            position: 722,
          },
          "270": {
            position: 71,
          },
        },
        timer: 80,
        turningPoints: {
          LEFT: {
            "0": {
              x: 716.5,
              y: 71,
            },
            "90": {
              x: 700,
              y: 54.5,
            },
            "180": {
              x: 678,
              y: 49,
            },
            "270": {
              x: 702.5,
              y: 65.5,
            },
          },
          RIGHT: {
            "0": {
              x: 683.5,
              y: 49,
            },
            "90": {
              x: 716.5,
              y: 54.5,
            },
            "180": {
              x: 713.5,
              y: 71,
            },
            "270": {
              x: 683.5,
              y: 65.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 636,
          },
          "90": {
            position: 36,
          },
          "180": {
            position: 279,
          },
          "270": {
            position: 156,
          },
        },
        width: 44,
        x: 700,
        y: 60,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 678,
          },
          "90": {
            position: 209,
          },
          "180": {
            position: 722,
          },
          "270": {
            position: 231,
          },
        },
        timer: 18,
        turningPoints: {
          LEFT: {
            "0": {
              x: 716.5,
              y: 231,
            },
            "90": {
              x: 700,
              y: 214.5,
            },
            "180": {
              x: 678,
              y: 209,
            },
            "270": {
              x: 702.5,
              y: 225.5,
            },
          },
          RIGHT: {
            "0": {
              x: 683.5,
              y: 209,
            },
            "90": {
              x: 716.5,
              y: 214.5,
            },
            "180": {
              x: 713.5,
              y: 231,
            },
            "270": {
              x: 683.5,
              y: 225.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 636,
          },
          "90": {
            position: 132,
          },
          "180": {
            position: 279,
          },
          "270": {
            position: 316,
          },
        },
        width: 44,
        x: 700,
        y: 220,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 678,
          },
          "90": {
            position: 369,
          },
          "180": {
            position: 722,
          },
          "270": {
            position: 391,
          },
        },
        timer: 55,
        turningPoints: {
          LEFT: {
            "0": {
              x: 716.5,
              y: 391,
            },
            "90": {
              x: 700,
              y: 374.5,
            },
            "180": {
              x: 678,
              y: 369,
            },
            "270": {
              x: 702.5,
              y: 385.5,
            },
          },
          RIGHT: {
            "0": {
              x: 683.5,
              y: 369,
            },
            "90": {
              x: 716.5,
              y: 374.5,
            },
            "180": {
              x: 713.5,
              y: 391,
            },
            "270": {
              x: 683.5,
              y: 385.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 636,
          },
          "90": {
            position: 316,
          },
          "180": {
            position: 279,
          },
          "270": {
            position: 476,
          },
        },
        width: 44,
        x: 700,
        y: 380,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 678,
          },
          "90": {
            position: 529,
          },
          "180": {
            position: 722,
          },
          "270": {
            position: 551,
          },
        },
        timer: 235,
        turningPoints: {
          LEFT: {
            "0": {
              x: 716.5,
              y: 551,
            },
            "90": {
              x: 700,
              y: 534.5,
            },
            "180": {
              x: 678,
              y: 529,
            },
            "270": {
              x: 702.5,
              y: 545.5,
            },
          },
          RIGHT: {
            "0": {
              x: 683.5,
              y: 529,
            },
            "90": {
              x: 716.5,
              y: 534.5,
            },
            "180": {
              x: 713.5,
              y: 551,
            },
            "270": {
              x: 683.5,
              y: 545.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 636,
          },
          "90": {
            position: 476,
          },
          "180": {
            position: 279,
          },
          "270": {
            position: 636,
          },
        },
        width: 44,
        x: 700,
        y: 540,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 678,
          },
          "90": {
            position: 689,
          },
          "180": {
            position: 722,
          },
          "270": {
            position: 711,
          },
        },
        timer: 159,
        turningPoints: {
          LEFT: {
            "0": {
              x: 716.5,
              y: 711,
            },
            "90": {
              x: 700,
              y: 694.5,
            },
            "180": {
              x: 678,
              y: 689,
            },
            "270": {
              x: 702.5,
              y: 705.5,
            },
          },
          RIGHT: {
            "0": {
              x: 683.5,
              y: 689,
            },
            "90": {
              x: 716.5,
              y: 694.5,
            },
            "180": {
              x: 713.5,
              y: 711,
            },
            "270": {
              x: 683.5,
              y: 705.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 636,
          },
          "90": {
            position: 636,
          },
          "180": {
            position: 279,
          },
          "270": {
            position: 279,
          },
        },
        width: 44,
        x: 700,
        y: 700,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 678,
          },
          "90": {
            position: 849,
          },
          "180": {
            position: 722,
          },
          "270": {
            position: 871,
          },
        },
        timer: 8,
        turningPoints: {
          LEFT: {
            "0": {
              x: 716.5,
              y: 871,
            },
            "90": {
              x: 700,
              y: 854.5,
            },
            "180": {
              x: 678,
              y: 849,
            },
            "270": {
              x: 702.5,
              y: 865.5,
            },
          },
          RIGHT: {
            "0": {
              x: 683.5,
              y: 849,
            },
            "90": {
              x: 716.5,
              y: 854.5,
            },
            "180": {
              x: 713.5,
              y: 871,
            },
            "270": {
              x: 683.5,
              y: 865.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 636,
          },
          "90": {
            position: 796,
          },
          "180": {
            position: 279,
          },
          "270": {
            position: 343,
          },
        },
        width: 44,
        x: 700,
        y: 860,
      },
    ],
    [
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 838,
          },
          "90": {
            position: 49,
          },
          "180": {
            position: 882,
          },
          "270": {
            position: 71,
          },
        },
        timer: 51,
        turningPoints: {
          LEFT: {
            "0": {
              x: 876.5,
              y: 71,
            },
            "90": {
              x: 860,
              y: 54.5,
            },
            "180": {
              x: 838,
              y: 49,
            },
            "270": {
              x: 862.5,
              y: 65.5,
            },
          },
          RIGHT: {
            "0": {
              x: 843.5,
              y: 49,
            },
            "90": {
              x: 876.5,
              y: 54.5,
            },
            "180": {
              x: 873.5,
              y: 71,
            },
            "270": {
              x: 843.5,
              y: 65.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 796,
          },
          "90": {
            position: 36,
          },
          "180": {
            position: 343,
          },
          "270": {
            position: 156,
          },
        },
        width: 44,
        x: 860,
        y: 60,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 838,
          },
          "90": {
            position: 209,
          },
          "180": {
            position: 882,
          },
          "270": {
            position: 231,
          },
        },
        timer: 252,
        turningPoints: {
          LEFT: {
            "0": {
              x: 876.5,
              y: 231,
            },
            "90": {
              x: 860,
              y: 214.5,
            },
            "180": {
              x: 838,
              y: 209,
            },
            "270": {
              x: 862.5,
              y: 225.5,
            },
          },
          RIGHT: {
            "0": {
              x: 843.5,
              y: 209,
            },
            "90": {
              x: 876.5,
              y: 214.5,
            },
            "180": {
              x: 873.5,
              y: 231,
            },
            "270": {
              x: 843.5,
              y: 225.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 796,
          },
          "90": {
            position: 132,
          },
          "180": {
            position: 343,
          },
          "270": {
            position: 316,
          },
        },
        width: 44,
        x: 860,
        y: 220,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 838,
          },
          "90": {
            position: 369,
          },
          "180": {
            position: 882,
          },
          "270": {
            position: 391,
          },
        },
        timer: 146,
        turningPoints: {
          LEFT: {
            "0": {
              x: 876.5,
              y: 391,
            },
            "90": {
              x: 860,
              y: 374.5,
            },
            "180": {
              x: 838,
              y: 369,
            },
            "270": {
              x: 862.5,
              y: 385.5,
            },
          },
          RIGHT: {
            "0": {
              x: 843.5,
              y: 369,
            },
            "90": {
              x: 876.5,
              y: 374.5,
            },
            "180": {
              x: 873.5,
              y: 391,
            },
            "270": {
              x: 843.5,
              y: 385.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 796,
          },
          "90": {
            position: 316,
          },
          "180": {
            position: 343,
          },
          "270": {
            position: 476,
          },
        },
        width: 44,
        x: 860,
        y: 380,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 838,
          },
          "90": {
            position: 529,
          },
          "180": {
            position: 882,
          },
          "270": {
            position: 551,
          },
        },
        timer: 242,
        turningPoints: {
          LEFT: {
            "0": {
              x: 876.5,
              y: 551,
            },
            "90": {
              x: 860,
              y: 534.5,
            },
            "180": {
              x: 838,
              y: 529,
            },
            "270": {
              x: 862.5,
              y: 545.5,
            },
          },
          RIGHT: {
            "0": {
              x: 843.5,
              y: 529,
            },
            "90": {
              x: 876.5,
              y: 534.5,
            },
            "180": {
              x: 873.5,
              y: 551,
            },
            "270": {
              x: 843.5,
              y: 545.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 796,
          },
          "90": {
            position: 476,
          },
          "180": {
            position: 343,
          },
          "270": {
            position: 636,
          },
        },
        width: 44,
        x: 860,
        y: 540,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: false,
        stopLine: {
          "0": {
            position: 838,
          },
          "90": {
            position: 689,
          },
          "180": {
            position: 882,
          },
          "270": {
            position: 711,
          },
        },
        timer: 95,
        turningPoints: {
          LEFT: {
            "0": {
              x: 876.5,
              y: 711,
            },
            "90": {
              x: 860,
              y: 694.5,
            },
            "180": {
              x: 838,
              y: 689,
            },
            "270": {
              x: 862.5,
              y: 705.5,
            },
          },
          RIGHT: {
            "0": {
              x: 843.5,
              y: 689,
            },
            "90": {
              x: 876.5,
              y: 694.5,
            },
            "180": {
              x: 873.5,
              y: 711,
            },
            "270": {
              x: 843.5,
              y: 705.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 796,
          },
          "90": {
            position: 636,
          },
          "180": {
            position: 343,
          },
          "270": {
            position: 279,
          },
        },
        width: 44,
        x: 860,
        y: 700,
      },
      {
        claims: [],
        duration: 300,
        height: 22,
        isAvenueGreen: true,
        stopLine: {
          "0": {
            position: 838,
          },
          "90": {
            position: 849,
          },
          "180": {
            position: 882,
          },
          "270": {
            position: 871,
          },
        },
        timer: 134,
        turningPoints: {
          LEFT: {
            "0": {
              x: 876.5,
              y: 871,
            },
            "90": {
              x: 860,
              y: 854.5,
            },
            "180": {
              x: 838,
              y: 849,
            },
            "270": {
              x: 862.5,
              y: 865.5,
            },
          },
          RIGHT: {
            "0": {
              x: 843.5,
              y: 849,
            },
            "90": {
              x: 876.5,
              y: 854.5,
            },
            "180": {
              x: 873.5,
              y: 871,
            },
            "270": {
              x: 843.5,
              y: 865.5,
            },
          },
        },
        turnZone: {
          "0": {
            position: 796,
          },
          "90": {
            position: 796,
          },
          "180": {
            position: 343,
          },
          "270": {
            position: 343,
          },
        },
        width: 44,
        x: 860,
        y: 860,
      },
    ],
  ],
  lightPhase: 0,
  lightTimer: 0,
  nextCarId: 0,
  stepsUntilSpawn: 0,
  streetsY: new Float32Array([60, 220, 380, 540, 700, 860]),
};
