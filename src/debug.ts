import type { ChangeLaneScheduler } from "./cars/car.types";
import type { ChangeLaneTracker } from "./cars/change-lane-tracker";
import type { Heading } from "./cars/spawn";
import type { MapConfig } from "./config";
import type { Car, MapState, State } from "./state";

import { HEADING } from "./cars/spawn";
import { getStopLine } from "./intersection/calculate-speed-at-intersection";
import { consoleZoomIn } from "./listeners/map-control";
import { toggleAnimation } from "./listeners/menu";
import { getIntersection } from "./utils/utils";

export interface WindowDebugContext {
  changeLaneScheduler: ChangeLaneScheduler;
  changeLaneTracker: ChangeLaneTracker;
  frameCount: number;
  mapConfig: MapConfig;
  mapState: MapState;
  state: State;
}

declare global {
  interface Window {
    changeLaneScheduler: ChangeLaneScheduler;
    changeLaneTracker: ChangeLaneTracker;
    frameCount: number;
    getCars: (heading: Heading, avenueIndex: number, streetIndex: number, range: number) => void;
    state: State;
    toggleAnimation: () => void;
    zoomIn: (scale: number) => void;
  }
}

export function installDebugTools({ changeLaneScheduler, changeLaneTracker, frameCount, mapConfig, mapState, state }: WindowDebugContext): void {
  if (!import.meta.env.DEV) {
    return;
  }
  console.log("Installling debug tools");
  window.getCars = getCars;
  window.state = state;
  window.frameCount = frameCount;
  window.changeLaneTracker = changeLaneTracker;
  window.changeLaneScheduler = changeLaneScheduler;
  window.toggleAnimation = toggleAnimation;
  window.zoomIn = (scale: number) => {
    consoleZoomIn(state, mapState, mapConfig, scale);
  };
}

/**
 * For a given direction of travel, get the cars which are at an intersection
 * and sort the results by lane and position
 * */
function getCars(heading: Heading, avenueIndex: number, streetIndex: number, margin = 50): Car[] {
  const intersection = getIntersection(window.state, avenueIndex, streetIndex);

  const ix = intersection.x;
  const iy = intersection.y;

  const byLane = (a: Car, b: Car) => a.laneIndex - b.laneIndex;

  const northSouthY = {
    yFrom: getStopLine(intersection, HEADING.north),
    yTo: getStopLine(intersection, HEADING.south),
  };

  const intersectionConfigs: Record<
    Heading,
    {
      byPosition: (a: Car, b: Car) => number;
      xFrom: number;
      xTo: number;
      yFrom: number;
      yTo: number;
    }
  > = {
    0: {
      xFrom: ix - margin,
      xTo: ix,
      ...northSouthY,
      byPosition: (a, b) => b.x - a.x,
    },
    90: {
      byPosition: (a, b) => b.y - a.y,
      xFrom: ix,
      xTo: getStopLine(intersection, HEADING.west),
      yFrom: iy - margin,
      yTo: iy,
    },
    180: {
      xFrom: ix,
      xTo: ix + margin,
      ...northSouthY,
      byPosition: (a, b) => a.x - b.x,
    },
    270: {
      byPosition: (a, b) => a.y - b.y,
      xFrom: getStopLine(intersection, HEADING.east),
      xTo: ix,
      yFrom: iy,
      yTo: iy + margin,
    },
  };

  const config = intersectionConfigs[heading];
  const { byPosition, xFrom, xTo, yFrom, yTo } = config;

  console.log(`intersection centre x: ${String(ix)}, y:${String(iy)}`);
  console.log(`range ${String(xFrom)} < x < x:${String(xTo)} and ${String(yFrom)} < y < y:${String(yTo)}`);

  return window.state.cars
    .filter((c) => c.x > xFrom && c.x < xTo && c.y > yFrom && c.y < yTo)
    .sort((a, b) => byLane(a, b) || byPosition(a, b));
}
