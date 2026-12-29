import type { MapConfig } from "../config";
import type { State } from "../state";

import { createInitialTurning } from "../state";
import { getIntersection, getRandomRoad, isRandomChoice, isTravellingEast } from "../utils/utils";
import { getCarLane } from "./lane-centre-position";

export interface Road {
  index: number;
  value: number;
}

type Axis = "avenue" | "street";
type Car = State["cars"][number];
type GridIndices = Pick<SpawnProps, "avenueIndex" | "streetIndex">;
type SpawnProps = Pick<
  Car,
  "angle" | "avenueIndex" | "colour" | "destination" | "streetIndex" | "x" | "y"
>;

export const HEADING = {
  east: 0,
  north: 90,
  south: 270,
  west: 180,
} as const;

export type Heading = (typeof HEADING)[keyof typeof HEADING];

type Direction = keyof typeof HEADING;

const HEADING_VALUES: readonly number[] = Object.values(HEADING);

export const HEADING_NAMES = Object.fromEntries(
  Object.entries(HEADING).map(([key, value]) => [value, key])
) as Record<Heading, keyof typeof HEADING>;

export function isHeadingValue(angle: number): boolean {
  return HEADING_VALUES.includes(angle);
}

// TODO @deprecated
export const ANGLE = HEADING;
export type AngleValue = (typeof ANGLE)[keyof typeof ANGLE];

export const CAR_SPECS = {
  length: 8,
  speed: 2,
  width: 4,
} as const;

const RED = "#ef4444";
const BLUE = "#3b82f6";
const GREEN = "#10b981";
const AMBER = "#f59e0b";

const DIRECTION_COLOURS: Record<Direction, string> = {
  east: RED,
  north: BLUE,
  south: GREEN,
  west: AMBER,
};

const SPAWN_INTERVAL = 8;
const MAX_CARS = 300;
const NUMBER_OF_CARS_TO_SPAWN = 10;

/** How many random positions to try before giving up on a single car. */
const MAX_SPAWN_ATTEMPTS = 5;
/** Minimum centre-to-centre distance (on both axes) between a new car and any existing one. */
const MIN_SPAWN_GAP = CAR_SPECS.length;

/** Offset of a car from the middle of its half of an avenue, picking one of two sub-lanes. */
const AVENUE_SUB_LANE_OFFSET = CAR_SPECS.width;

const DEFAULT_DESTINATION: GridIndices = { avenueIndex: 5, streetIndex: 5 };

// Starts at SPAWN_INTERVAL so the very first call to `spawnCars` spawns immediately.
let spawnTimer = SPAWN_INTERVAL;
let nextCarId = 0;

interface AxisSpec {
  /** Map extent in the direction of travel. */
  alongRange: (mapConfig: MapConfig) => [min: number, max: number];
  /** How many roads of the *other* type cross this one (used for the edge index). */
  crossCount: (state: State) => number;
  directions: { backward: Direction; forward: Direction };
  /** `roadIndex` is ignored by axes whose direction is random rather than per-road. */
  isForward: (roadIndex: number) => boolean;
  /** Offset from the road centre, perpendicular to travel. */
  laneOffset: (forward: boolean, mapConfig: MapConfig) => number;
  pickRoad: (state: State) => Road;
  toGrid: (roadIndex: number, crossIndex: number) => GridIndices;
  toXY: (along: number, across: number) => { x: number; y: number };
}

export function __testResetCarId(value = 0): void {
  nextCarId = value;
}

export function __testResetSpawnTimer(value = SPAWN_INTERVAL): void {
  spawnTimer = value;
}

const AXES: Record<Axis, AxisSpec> = {
  avenue: {
    alongRange: ({ bounds }) => [bounds.minY, bounds.maxY],
    crossCount: (state) => state.streetsY.length,
    directions: { backward: "south", forward: "north" },
    isForward: (_roadIndex) => isRandomChoice(),
    laneOffset: (forward, { avenueWidth }) => {
      const magnitude = avenueWidth / 4 + pick(-AVENUE_SUB_LANE_OFFSET, AVENUE_SUB_LANE_OFFSET);
      return forward ? magnitude : -magnitude;
    },
    pickRoad: (state) => getRandomRoad(state.avenuesX),
    toGrid: (road, cross) => ({ avenueIndex: road, streetIndex: cross }),
    toXY: (along, across) => ({ x: across, y: along }),
  },
  street: {
    alongRange: ({ bounds }) => [bounds.minX, bounds.maxX],
    crossCount: (state) => state.avenuesX.length,
    directions: { backward: "west", forward: "east" },
    isForward: (roadIndex) => isTravellingEast(roadIndex),
    // Each direction gets its own lane. Swap the signs if the lanes
    // end up on the wrong side for your y-axis orientation.
    laneOffset: (_forward, { halfSt }) => pick(-halfSt / 2, halfSt / 2),
    pickRoad: (state) => getRandomRoad(state.streetsY),
    toGrid: (road, cross) => ({ avenueIndex: cross, streetIndex: road }),
    toXY: (along, across) => ({ x: along, y: across }),
  },
};

export function spawnCars(
  state: State,
  mapConfig: MapConfig,
  numberOfCars: number = NUMBER_OF_CARS_TO_SPAWN
): void {
  spawnTimer++;
  if (spawnTimer < SPAWN_INTERVAL) return;
  spawnTimer = 0;

  const capacity = Math.max(0, MAX_CARS - state.cars.length);
  const count = Math.min(numberOfCars, capacity);

  for (let i = 0; i < count; i++) {
    const car = trySpawnCar(state, mapConfig);
    if (car) {
      car.laneIndex = getCarLane(
        mapConfig,
        car,
        getIntersection(state, car.avenueIndex, car.streetIndex)
      );
      state.cars.push(car);
    }
  }
}

function createCar(spawnProps: SpawnProps): Car {
  return {
    id: nextCarId++,
    laneIndex: -1,
    turning: createInitialTurning(),
    ...spawnProps,
    ...CAR_SPECS,
    speed: 1 + Math.random(),
  };
}

function edgeIndex(atStart: boolean, length: number): number {
  return atStart ? 0 : length - 1;
}

function getSpawnProps(axis: Axis, state: State, mapConfig: MapConfig): SpawnProps {
  const spec = AXES[axis];

  const road = spec.pickRoad(state);
  const forward = spec.isForward(road.index);
  const direction = forward ? spec.directions.forward : spec.directions.backward;

  const [min, max] = spec.alongRange(mapConfig);
  const crossIndex = edgeIndex(forward, spec.crossCount(state));

  return {
    angle: ANGLE[direction],
    colour: DIRECTION_COLOURS[direction],
    destination: pickDestination(),
    ...spec.toGrid(road.index, crossIndex),
    ...spec.toXY(forward ? min : max, road.value + spec.laneOffset(forward, mapConfig)),
  };
}

function overlapsExistingCar(cars: readonly Car[], x: number, y: number): boolean {
  return cars.some(
    (car) => Math.abs(car.x - x) < MIN_SPAWN_GAP && Math.abs(car.y - y) < MIN_SPAWN_GAP
  );
}

function pick<T>(a: T, b: T): T {
  return isRandomChoice() ? a : b;
}

function pickDestination(): GridIndices {
  return {
    avenueIndex: DEFAULT_DESTINATION.avenueIndex,
    streetIndex: DEFAULT_DESTINATION.streetIndex,
  };
}

function trySpawnCar(state: State, mapConfig: MapConfig): Car | null {
  for (let attempt = 0; attempt < MAX_SPAWN_ATTEMPTS; attempt++) {
    const axis = pick<Axis>("avenue", "street");
    const props = getSpawnProps(axis, state, mapConfig);

    if (overlapsExistingCar(state.cars, props.x, props.y)) {
      continue;
    }
    return createCar(props);
  }
  return null;
}
