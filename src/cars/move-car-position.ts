import type { Car, Coordinate, State, TurningDirection } from "../state";

import { IntersectionNotFoundError } from "../errors/errors";
import { getNewAngle, getSign } from "../utils/utils";

const QUARTER = Math.PI / 2;

export function moveCarPosition(state: State, car: Car) {
  if (car.speed === 0) {
    return;
  }

  if (car.turning.isDecisionMade && car.turning.isTurning && car.turning.direction) {
    moveCarAroundCorner(state, car);
  } else {
    // Move car along its heading vector
    const rad = (car.angle * Math.PI) / 180;

    car.x += Math.cos(rad) * car.speed;
    car.y += Math.sin(rad) * car.speed;
  }
}

function  getEndOfCornerCoordinate(state: State, car: Car): Coordinate {
  const intersection = state.intersections[car.avenueIndex]?.[car.streetIndex];

  if (intersection) {
    const point: Coordinate | undefined = intersection.turningPoints[car.turning.direction]?.[car.angle];
    // const point: Coordinate | undefined = intersection.turningPoints[car.turning.direction]?.[car.angle];

    if (point) return point;

    throw new Error(`Turning point not found: ${car.turning.direction}, ${car.angle}`);
  }

  throw new IntersectionNotFoundError(car.avenueIndex, car.streetIndex);
}

function moveCarAroundCorner(state: State, car: Car) {
  const t = car.turning;

  const end = getEndOfCornerCoordinate(state, car);

  const sign = getSign(t.direction);

  // First frame of the turn: car.x / car.y is the start point
  if (t.turnProgressAngle === 0 || !t.center || !t.radius) {
    const heading = (car.angle * Math.PI) / 180;
    const r = Math.hypot(end.x - car.x, end.y - car.y) / Math.SQRT2;

    t.radius = r;
    t.center = {
      x: car.x - sign * Math.sin(heading) * r,
      y: car.y + sign * Math.cos(heading) * r,
    };
  }

  const { center, radius } = t;

  // Arc length per frame = speed, so ;the angle step = speed / radius
  const step = Math.min(car.speed / radius, QUARTER - t.turnProgressAngle);
  t.turnProgressAngle += step;

  // Where the car currently is on the circle, then rotate it by one step
  const theta = Math.atan2(car.y - center.y, car.x - center.x) + sign * step;

  car.x = center.x + Math.cos(theta) * radius;
  car.y = center.y + Math.sin(theta) * radius;

  // Heading is the tangent, 90° ahead of theta
  //   car.turning.turnProgressAngle = ((theta + sign * QUARTER) * 180) / Math.PI;

  // Done: snap to the exact end and final heading, then reset
  if (t.turnProgressAngle >= QUARTER) {
    // car.x = end.x;
    // car.y = end.y;
    car.angle = getNewAngle(t.direction, car.angle);

    t.isTurning = false;
    t.isDecisionMade = false;
    t.turnProgressAngle = 0;
    t.center = undefined;
    t.radius = undefined;
    t.direction = undefined;
  }
}
