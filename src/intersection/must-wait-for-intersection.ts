import type { Car, Intersection, State } from "../state";
import type { Movement } from "./utils";

import { normalize } from "../utils/utils";
import { conflicts } from "./geometry";
import { isExitBlocked } from "./is-exit-blocked";

export const APPROACH_DISTANCE = 40; // start deciding/braking this far (front bumper to intersection)

const CLAIM_DISTANCE = 15; // must be > gap between stop line and intersection

const minX = (b: Intersection) => b.x - b.width / 2;
const maxX = (b: Intersection) => b.x + b.width / 2;
const minY = (b: Intersection) => b.y - b.height / 2;
const maxY = (b: Intersection) => b.y + b.height / 2;

/**
 * True if this car should stop for the intersection (conflicting traffic, or no room beyond).
 * Call it every frame for the car's upcoming intersection, including on red,
 * because it also keeps the claims up to date.
 */
export function mustWaitForIntersection(
  state: State,
  intersection: Intersection,
  car: Car,
  isGreen: boolean
): boolean {
  pruneClaims(state, intersection);

  const idx = intersection.claims.findIndex((c) => c.carId === car.id);
  const mine = idx >= 0 ? intersection.claims[idx] : undefined;

  // Already in the intersection: never stop. Register it if it got in without a claim.
  if (isInside(intersection, car)) {
    if (!mine)
      intersection.claims.push({ carId: car.id, entered: true, movement: movementOf(car) });
    return false;
  }
  // Red: give up an unused claim so cross traffic isn't blocked by a car that can't go.
  if (!isGreen) {
    if (mine) intersection.claims.splice(idx, 1);
    return false;
  }

  if (mine) return false; // cleared and on its way in

  const dist = distanceToEntry(intersection, car);
  if (dist === null || dist > APPROACH_DISTANCE) return false;

  const movement = movementOf(car);
  const blocker = intersection.claims.find((c) => conflicts(intersection, movement, c.movement));
  if (blocker) {
    return true;
  }

  if (isExitBlocked(state, intersection, car, movement)) return true;
  if (dist <= CLAIM_DISTANCE) intersection.claims.push({ carId: car.id, entered: false, movement });
  return false;
}

function distanceToEntry(intersection: Intersection, car: Car): null | number {
  let ahead: number, halfLateral: number, lateral: number;

  switch (normalize(Math.round(car.angle / 90) * 90)) {
    case 0:
      ahead = minX(intersection) - car.x;
      lateral = car.y - intersection.y;
      halfLateral = intersection.height / 2;
      break;
    case 90:
      ahead = minY(intersection) - car.y;
      lateral = car.x - intersection.x;
      halfLateral = intersection.width / 2;
      break;
    case 180:
      ahead = car.x - maxX(intersection);
      lateral = car.y - intersection.y;
      halfLateral = intersection.height / 2;
      break;
    default:
      ahead = car.y - maxY(intersection);
      lateral = car.x - intersection.x;
      halfLateral = intersection.width / 2;
      break;
  }

  if (Math.abs(lateral) > halfLateral) return null;
  const front = ahead;
  return front >= 0 ? front : null;
}

function isInside(intersection: Intersection, car: Car): boolean {
  return (
    car.x > minX(intersection) &&
    car.x < maxX(intersection) &&
    car.y > minY(intersection) &&
    car.y < maxY(intersection)
  );
}

function movementOf(car: Car): Movement {
  return {
    direction: car.turning.direction,
    heading: car.angle,
    laneIndex: car.laneIndex,
  };
}

function pruneClaims(state: State, intersection: Intersection) {
  for (let i = intersection.claims.length - 1; i >= 0; i--) {
    const c = intersection.claims[i];
    if (!c) continue;
    const car = state.carsById.get(c.carId);

    if (!car) {
      intersection.claims.splice(i, 1); // car was removed from the simulator
    } else if (isInside(intersection, car)) {
      c.entered = true;
    } else if (c.entered || distanceToEntry(intersection, car) === null) {
      intersection.claims.splice(i, 1); // has crossed and cleared the intersection
    }
  }
}
