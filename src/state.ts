// TODO:  Move types into a new file strucutre

export enum TurningDirection {
  LEFT = "LEFT",
  RIGHT = "RIGHT",
}

export interface Car {
  angle: number;
  avenueIndex: number;
  colour: string;
  destination: { avenueIndex: number; streetIndex: number };
  id: number;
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
  // TODO remove x,y below
  // centrePoint: Coordinate;
  duration: number;
  isAvenueGreen: boolean;
  timer: number;
  turningPoints?: TurningPoints;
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
  intersections: Intersection[][];
  lightPhase: number; // 0 or 1, representing the alternating phase
  lightTimer: number;
  streetsY: Float32Array;
}

export interface Turning {
  center?: { x: number; y: number };
  direction?: TurningDirection;
  end?: { x: number; y: number };
  isDecisionMade: boolean;
  isTurning: boolean;
  radius?: number;
  turnProgressAngle: number;
}

export type TurningPoints = Partial<Record<TurningDirection, AngleMap>>;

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
  intersections: [],
  lightPhase: 0,
  lightTimer: 0,
  streetsY: new Float32Array(),
};
