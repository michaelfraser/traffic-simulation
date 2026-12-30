import type { MapConfig } from "../config";
import type { Intersection, State } from "../state";

import { random } from "../utils/random";
import { generateAxisPositions } from "./generate-axis-positions";
import { generateTurningPoints } from "./generate-turning-points";

export const DEFAULT_LIGHT_DURATION = 300;

export function createIntersections(state: State, mapConfig: MapConfig): void {
  state.intersections = [];

  state.avenuesX.forEach((x, a) => {
    const row: Intersection[] = [];
    state.streetsY.forEach((y, s) => {
      const axisPositions = generateAxisPositions(state, mapConfig, a,s);
      row.push({
        claims: [],
        duration: 300,
        height: mapConfig.streetWidth,
        isAvenueGreen: (a + s) % 2 === 0,
        stopLine: axisPositions.stopline,
        timer: Math.floor(random() * 300),
        turningPoints: generateTurningPoints(x, y, mapConfig.avenueWidth, mapConfig.streetWidth),
        turnZone: axisPositions.turnzone,
        width: mapConfig.avenueWidth,
        x,
        y,
      });
    });
    state.intersections.push(row);
  });
}

export function setupGrid(state: State, mapConfig: MapConfig): void {
  setupWorldDimensions(mapConfig);
  createRoads(state, mapConfig);
  createIntersections(state, mapConfig);

  const firstAvenue = state.avenuesX[0];
  const lastAvenue = state.avenuesX[state.avenuesX.length - 1];
  const firstStreet = state.streetsY[0];
  const lastStreet = state.streetsY[state.streetsY.length - 1];

  if (
    firstAvenue === undefined ||
    lastAvenue === undefined ||
    firstStreet === undefined ||
    lastStreet === undefined
  ) {
    throw new Error("Cannot calculate bounds for an empty road grid");
  }

  const buffer = 40;

  mapConfig.bounds = {
    maxX: lastAvenue + mapConfig.avenueWidth / 2 + buffer,
    maxY: lastStreet + mapConfig.streetWidth / 2 + buffer,
    minX: firstAvenue - mapConfig.avenueWidth / 2 - buffer,
    minY: firstStreet - mapConfig.streetWidth / 2 - buffer,
  };
}

export function updateTrafficLights(state: State): void {
  state.intersections.forEach((avenue) => {
    avenue.forEach((light) => {
      light.timer++;
      if (light.timer >= light.duration) {
        light.timer = 0;
        light.isAvenueGreen = !light.isAvenueGreen;
      }
    });
  });
}

function createRoadArray(rows: number, padding: number, spacing: number): Float32Array {
  const roads = new Float32Array(rows);

  for (let i = 0; i < rows; i++) {
    roads[i] = padding + i * spacing;
  }

  return roads;
}

function createRoads(state: State, mapConfig: MapConfig): void {
  state.avenuesX = createRoadArray(mapConfig.cols, mapConfig.padding, mapConfig.avenueSpacing);
  state.streetsY = createRoadArray(mapConfig.rows, mapConfig.padding, mapConfig.streetSpacing);
}

function setupWorldDimensions(mapConfig: MapConfig) {
  mapConfig.worldWidth =
    mapConfig.cols * mapConfig.avenueWidth +
    (mapConfig.cols - 1) * mapConfig.avenueSpacing +
    mapConfig.padding * 2;
  mapConfig.worldHeight =
    mapConfig.rows * mapConfig.streetWidth +
    (mapConfig.rows - 1) * mapConfig.streetSpacing +
    mapConfig.padding * 2;
}
