import type { Coordinate, Intersection } from "../state";
import type { Movement, MovementPath } from "./utils";

import { LANE_WIDTH } from "../config";
import { TurningDirection } from "../state";
import { isOnAvenue } from "../utils/utils";
import { directionOf, exitHeading, geometry } from "./utils";

const CONFLICT_DISTANCE = LANE_WIDTH * 0.8; // paths closer than this collide
const PATH_SAMPLES = 16;

export function conflicts(intersection: Intersection, a: Movement, b: Movement): boolean {
  const ka = keyOf(a);
  const kb = keyOf(b);

  if (a.heading === b.heading && a.laneIndex === b.laneIndex) return false;

  if (ka === kb) return false; // same path: normal car-following handles it

  const pairKey = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
  const cache = cacheFor(intersection);
  const hit = cache.conflicts.get(pairKey);
  // if (hit !== undefined) return hit;

  const pa = getPath(intersection, a).points;
  const pb = getPath(intersection, b).points;

  const limit = CONFLICT_DISTANCE * CONFLICT_DISTANCE;
  const result = pa.some((p) => pb.some((q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < limit));

  cache.conflicts.set(pairKey, result);
  return result;
}

/**
 * Centre-line of a movement through the intersection: straight line, or a curve for turns.
 * */
export function getPath(intersection: Intersection, movement: Movement): MovementPath {
  const cache = cacheFor(intersection);
  const key = keyOf(movement);
  const cached = cache.paths.get(key);
  if (cached !== undefined) return cached;

  const cx = intersection.x;
  const cy = intersection.y;
  const dIn = directionOf(movement.heading);
  const dOut = directionOf(exitHeading(movement));
  const hIn = halfExtent(intersection, dIn);
  const hOut = halfExtent(intersection, dOut);
  const inOffset = laneOffset(movement.heading, movement.laneIndex);
  const outOffset = laneOffset(exitHeading(movement), movement.laneIndex);

  const start = {
    x: cx - dIn.x * hIn + dIn.y * inOffset,
    y: cy - dIn.y * hIn - dIn.x * inOffset,
  };
  const end = {
    x: cx + dOut.x * hOut + dOut.y * outOffset,
    y: cy + dOut.y * hOut - dOut.x * outOffset,
  };

  const ctrl =
    movement.direction === TurningDirection.DEFAULT
      ? { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }
      : Math.abs(dIn.x) > 0.5
        ? { x: end.x, y: start.y }
        : { x: start.x, y: end.y };

  const points: Coordinate[] = [];
  for (let i = 0; i <= PATH_SAMPLES; i++) {
    const t = i / PATH_SAMPLES;
    const u = 1 - t;
    points.push({
      x: u * u * start.x + 2 * u * t * ctrl.x + t * t * end.x,
      y: u * u * start.y + 2 * u * t * ctrl.y + t * t * end.y,
    });
  }
  const path: MovementPath = { end, points, start };
  cache.paths.set(key, path);
  return path;
}

function cacheFor(intersection: Intersection) {
  let c = geometry.get(intersection);
  if (!c) {
    c = { conflicts: new Map(), paths: new Map() };
    geometry.set(intersection, c);
  }
  return c;
}

function halfExtent(intersection: Intersection, d: Coordinate) {
  return (Math.abs(d.x) > 0.5 ? intersection.width : intersection.height) / 2;
}

function keyOf(movement: Movement) {
  return `${String(movement.heading)}:${String(movement.laneIndex)}:${movement.direction}`;
}

/** Distance of a lane's centre to the RIGHT of the road's centre line, in the direction of travel. */
function laneOffset(heading: number, laneIndex: number): number {
  // Avenue (two-way): each direction's lanes start at the centre line.
  // Street (one-way, 2 lanes): the carriageway is centred, so its left edge is a full lane width to the left.
  const leftEdge = isOnAvenue(heading) ? 0 : -LANE_WIDTH;
  return leftEdge + (laneIndex + 0.5) * LANE_WIDTH;
}
