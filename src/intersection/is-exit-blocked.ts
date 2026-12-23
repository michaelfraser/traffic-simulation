import type { Car, Intersection, State } from "../state";
import type { Movement } from "./utils";

import { LANE_HALF_WIDTH } from "../config";
import { getPath } from "./geometry";
import { directionOf, exitHeading } from "./utils";

/** cars slower than this in the exit lane count as not clearing */
export const SLOW_SPEED_THRESHOLD = 0.2;

export function isExitBlocked(state: State, intersection: Intersection, car: Car, m: Movement): boolean {
  const { end: exit } = getPath(intersection, m);
  const exitAngle = exitHeading(m);
  const exitDirection = directionOf(exitAngle);
  const needed = car.length / 2;

  // Free space before the nearest slow/stopped car in the exit lane.
  let free = Infinity;
  for (const other of state.cars) {
    if (other.speed > SLOW_SPEED_THRESHOLD) continue;
    if (other.laneIndex !== m.laneIndex) continue;
    if (other.angle !== exitAngle) continue;
    if (other === car) continue;

    const dx = other.x - exit.x;
    const dy = other.y - exit.y;
    const along = dx * exitDirection.x + dy * exitDirection.y; // distance down the exit lane
    const lateral = -dx * exitDirection.y + dy * exitDirection.x; // offset from the lane centre

    if (Math.abs(lateral) > LANE_HALF_WIDTH) continue; // different lane
    if (along < -other.length) continue; // still behind the entry

    free = Math.min(free, Math.max(along, 0));
  }

  // Space already promised to cleared cars heading for the same exit lane.
  for (const claim of intersection.claims) {
    if (claim.carId === car.id) continue;
    if (exitHeading(claim.movement) === exitAngle && claim.movement.laneIndex === m.laneIndex) {
      const other = state.carsById.get(claim.carId);
      if (!other) continue; // removed this tick; the next prune will drop the claim

      free -= other.length;
    }
  }
  return free < needed;  
}

