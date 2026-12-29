import type { Car } from "../state";
import type { Heading } from "./spawn";

export interface ActiveLaneChange {
  axis: Axis;
  carId: Car["id"];
  fromLaneIndex: number;
  progress: number;
  remainingTicks: number;
  startCoord: number;
  targetCoord: number;
  targetLaneIndex: number;
}
export type Axis = "x" | "y";

export interface ChangeLaneScheduler {
  activeByCarId: Map<Car["id"], ActiveLaneChange>;
  cooldownUntilTick: Map<Car["id"], number>;
  evalCursor: number;
  tick: number;
}
export type Direction = -1 | 1;

/** The positions for the lane boundaries, this is relative to the direction of travel */
export interface LaneBoundary {
  leftPosition: number;
  rightPosition: number;
}

export interface LaneChangeConfig {
  axis: Axis;
  direction: Direction;
}

export type LaneDeltaByHeading = Partial<Record<Heading, LaneChangeConfig>>;

