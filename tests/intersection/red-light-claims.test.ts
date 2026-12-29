import type { Intersection, State } from "../../src/state";

import { describe, expect, it } from "vitest";

import { HEADING } from "../../src/cars/spawn";
import {
  calculateSpeedAtIntersection,
  getStopLine,
} from "../../src/intersection/calculate-speed-at-intersection";
import { TurningDirection } from "../../src/state";
import { mockIntersections } from "../cars/mocks";
import { makeCar } from "../utils";

describe("red light claims", () => {
  it("releases an unused claim when the light is red", () => {
    const intersection: Intersection = {
      ...mockIntersections[0]![0]!,
      claims: [],
      isAvenueGreen: true, // so the street is red
    };

    const stopLine = getStopLine(intersection, HEADING.east);

    const car = makeCar({
      streetIndex: 0,
      x: stopLine - 10,
      y: intersection.y,
    });

    intersection.claims.push({
      carId: car.id,
      entered: false,
      movement: { direction: TurningDirection.DEFAULT, heading: HEADING.east, laneIndex: 0 },
    });

    const state = {
      carsById: new Map([[car.id, car]]),
      intersections: [[intersection]],
    } as State;

    calculateSpeedAtIntersection(state, car);

    expect(intersection.claims).toHaveLength(0);
  });
});
