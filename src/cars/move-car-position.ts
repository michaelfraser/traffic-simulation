import type { Car, Coordinate, State } from "../state";

import { createInitialTurning } from "../state";
import { assertTurningDirection, getIntersection, getNewAngle, getSign } from "../utils/utils";

const QUARTER = Math.PI / 2;

export function moveCarPosition(state: State, car: Car) {
  if (car.speed === 0) {
    return;
  }

  let canMoveCarAroundCorner = false;

  if (car.turning.isDecisionMade && car.turning.isTurning) {
    if (assertTurningDirection(car.turning.direction)) {
      canMoveCarAroundCorner = true;
    } else {
      throw new Error(`Unexpected turning direction ${car.turning.direction}`);
    }
  }

  if (canMoveCarAroundCorner) {
    moveCarAroundCorner(state, car);
  } else {
    // Move car along its heading vector
    const rad = (car.angle * Math.PI) / 180;

    car.x += Math.cos(rad) * car.speed;
    car.y += Math.sin(rad) * car.speed;
  }
}

function getEndOfCornerCoordinate(state: State, car: Car): Coordinate {
  const intersection = getIntersection(state, car.avenueIndex, car.streetIndex);

  const point: Coordinate | undefined =
    intersection.turningPoints[car.turning.direction]?.[car.angle];

  if (point) return point;

  throw new Error(`Turning point not found: ${car.turning.direction}, ${String(car.angle)}`);
}

function moveCarAroundCorner(state: State, car: Car) {
  const turning = car.turning;

  const end = getEndOfCornerCoordinate(state, car);

  const sign = getSign(turning.direction);

  // First frame of the turn: car.x / car.y is the start point
  if (turning.turnProgressAngle === 0 || !turning.center || !turning.radius) {
    const heading = (car.angle * Math.PI) / 180;
    const r = Math.hypot(end.x - car.x, end.y - car.y) / Math.SQRT2;

    turning.radius = r;
    turning.center = {
      x: car.x - sign * Math.sin(heading) * r,
      y: car.y + sign * Math.cos(heading) * r,
    };
  }

  const { center, radius } = turning;

  // Arc length per frame = speed, so the angle step = speed / radius
  const step = Math.min(car.speed / radius, QUARTER - turning.turnProgressAngle);
  turning.turnProgressAngle += step;

  // Where the car currently is on the circle, then rotate it by one step
  const theta = Math.atan2(car.y - center.y, car.x - center.x) + sign * step;

  car.x = center.x + Math.cos(theta) * radius;
  car.y = center.y + Math.sin(theta) * radius;

  if (turning.turnProgressAngle >= QUARTER) {
    car.angle = getNewAngle(turning.direction, car.angle);
    car.turning = createInitialTurning();
  }
}
