// TODO:  Move types into a new file strucutre

import type { Heading } from "./cars/spawn";
import type { Claim } from "./intersection/utils";

export enum Turn {
  LEFT = "LEFT",
  RIGHT = "RIGHT",
}

// TODO:  Review this hack of adding DEFAULT to solve various TS and code complexity issues.
export enum TurningDirection {
  DEFAULT = "STRAIGHT",
  LEFT = "LEFT",
  RIGHT = "RIGHT",
}

export interface AxisPosition {
  position: number;
}

export type AxisPositions = Record<"stopline" | "turnzone", AngleAxisPositionMap>;

export interface Car {
  // TODO: rename to heading
  angle: Heading;
  avenueIndex: number;
  colour: string;
  destination: { avenueIndex: number; streetIndex: number };
  id: number;
  laneIndex: number;
  length: number;
  speed: number;
  streetIndex: number;
  turning: Turning;
  width: number;
  x: number;
  y: number;
}

export interface Coordinate {
  x: number;
  y: number;
}


export interface Intersection {
  claims: Claim[];
  // TODO remove x,y below
  // centrePoint: Coordinate;
  duration: number;
  height: number;
  isAvenueGreen: boolean;
  stopLine: AngleAxisPositionMap;
  timer: number;
  turningPoints: TurningPoints;
  turnZone: AngleAxisPositionMap;
  width: number;
  x: number;
  y: number;
}

export interface MapState {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  panX: number;
  panY: number;
  scale: number;
}

export interface State {
  avenuesX: Float32Array;
  cars: Car[];
  carsById: Map<Car["id"], Car>;
  intersections: Intersection[][];
  lightPhase: number; // 0 or 1, representing the alternating phase
  lightTimer: number;
  nextCarId: number;
  stepsUntilSpawn: number;
  streetsY: Float32Array;
}

export interface Turning {
  center?: { x: number; y: number };
  direction: TurningDirection;
  isDecisionMade: boolean;
  isTurning: boolean;
  radius?: number;
  turnProgressAngle: number;
}

export type TurningPoints = Partial<Record<TurningDirection, AngleMap>>;

type AngleAxisPositionMap = Partial<Record<Heading, AxisPosition>>;

type AngleMap = Partial<Record<number, Coordinate>>;

export function initialiseMapState(canvas: HTMLCanvasElement): MapState {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get 2D rendering context from canvas");
  }

  return {
    canvas,
    ctx,
    panX: 0,
    panY: 0,
    scale: 1,
  };
}

export const state: State = {
  avenuesX: new Float32Array(),
  cars: [],
  carsById: new Map(),
  intersections: [],
  lightPhase: 0,
  lightTimer: 0,
  nextCarId: 0,
  stepsUntilSpawn: 0,
  streetsY: new Float32Array(),
};

export function createInitialTurning(): Turning {
  return {
    center: undefined,
    direction: TurningDirection.DEFAULT,
    isDecisionMade: false,
    isTurning: false,
    radius: undefined,
    turnProgressAngle: 0,
  };
}

export function createTurningLeft(isTurning = false): Turning {
  return {
    ...createInitialTurning(),
    direction: TurningDirection.LEFT,
    isDecisionMade: true,
    isTurning: isTurning ? true : false,
  };
}

export function createTurningRight(isTurning = false): Turning {
  return {
    ...createInitialTurning(),
    direction: TurningDirection.RIGHT,
    isDecisionMade: true,
    isTurning: isTurning ? true : false,
  };
}
