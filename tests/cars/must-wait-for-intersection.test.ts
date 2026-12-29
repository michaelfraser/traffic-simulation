import type { Claim } from "../../src/intersection/utils";
import type { Car, Intersection, State } from "../../src/state";

import { beforeEach, describe, expect, it } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { SLOW_SPEED_THRESHOLD } from "../../src/intersection/is-exit-blocked";
import {
  APPROACH_DISTANCE,
  mustWaitForIntersection,
} from "../../src/intersection/must-wait-for-intersection";
import { createTurningRight, TurningDirection } from "../../src/state";
import { makeCar, minX, minY, setId, stoppedCar as stoppedCarDefault } from "../utils";
import { mockIntersections, mockState } from "./mocks";

// ---------- fixture ----------
//
//   Box covers 100..160 on both axes, centre (130, 130). Lane 0, right-hand traffic:
//     eastbound  y = CY + HALF   westbound  y = CY - HALF
//     northbound x = CX + HALF   southbound x = CX - HALF

const STOP_LINE = 0;
const INTERSECTION = mockIntersections[0]![0]!;
const HALF_WIDTH = INTERSECTION.width / 2;
const HALF_HEIGHT = INTERSECTION.height / 2;
const CAR_CENTRE = makeCar().length / 2;

const AT_LINE = STOP_LINE; // front bumper exactly on the stop line
/** on the approach, not yet at the line */
const APPROACHING = STOP_LINE + 30;
/** Far from the intersection stop line */
const FAR = APPROACH_DISTANCE + 20;

const stoppedCar = (alongRearGap: number, o?: Partial<Car>) =>
  stoppedCarDefault(INTERSECTION, alongRearGap, o);

/** frontGap = distance from the car's front bumper to the box edge it's approaching. */
const eastbound = (frontGap: number, o: Partial<Car> = {}) =>
  makeCar({
    angle: ANGLE.east,
    laneIndex: 1,
    streetIndex: 0,
    x: INTERSECTION.x - HALF_WIDTH - frontGap,
    y: INTERSECTION.y - 4,
    ...o,
  });

const westbound = (frontGap: number, o: Partial<Car> = {}) =>
  makeCar({
    angle: ANGLE.west,
    laneIndex: 1,
    x: INTERSECTION.x + HALF_WIDTH + frontGap,
    y: INTERSECTION.y - 4,
    ...o,
  });

const northbound = (frontGap: number, o: Partial<Car> = {}) =>
  makeCar({
    angle: ANGLE.north,
    laneIndex: 1,
    x: INTERSECTION.x + 4,
    y: INTERSECTION.y - HALF_HEIGHT - frontGap,
    ...o,
  });

const southbound = (frontGap: number, o: Partial<Car> = {}) =>
  makeCar({
    angle: ANGLE.south,
    laneIndex: 1,
    x: INTERSECTION.x - HALF_WIDTH - 4,
    y: INTERSECTION.y - HALF_HEIGHT + frontGap,
    ...o,
  });

describe("mustWaitForIntersection", () => {
  let intersection: Intersection;
  let state: State;

  function spawn(car: Car): Car {
    state.cars.push(car);
    return car;
  }

  beforeEach(() => {
    setId();
    intersection = { ...INTERSECTION, claims: [] };
    state = {
      ...mockState,
      cars: [],
      carsById: new Map(),
    };
  });

  /** Subject under test - mimics one tick for one car, rebuild the lookup then decide. */
  const sut = (car: Car, isGreen = true) => {
    state.carsById = new Map(state.cars.map((c) => [c.id, c]));
    return mustWaitForIntersection(state, intersection, car, isGreen);
  };

  describe("which cars it cares about", () => {
    it("ignores cars beyond the approach distance", () => {
      const car = spawn(eastbound(FAR));
      expect(sut(car)).toBe(false);
      expect(intersection.claims).toHaveLength(0);
    });

    it("ignores cars that have already passed the intersection and are driving away", () => {
      const car = spawn(eastbound(-100));
      expect(sut(car)).toBe(false);
      expect(intersection.claims).toHaveLength(0);
    });

    it("ignores cars on other roads, but claims for a car on this road", () => {
      // Distance between parallel roads
      const BLOCK = 200;

      const claimed = (car: Car) => intersection.claims.some((c) => c.carId === car.id);

      // Eastbound on the parallel street: same distance from its own line, one block over.
      const eastParallel = spawn(eastbound(AT_LINE, { y: eastbound(AT_LINE).y + BLOCK }));
      expect(sut(eastParallel)).toBe(false);
      expect(claimed(eastParallel)).toBe(false);

      // Southbound on the parallel avenue.
      const southParallel = spawn(southbound(AT_LINE, { x: southbound(AT_LINE).x + BLOCK }));
      expect(sut(southParallel)).toBe(false);
      expect(claimed(southParallel)).toBe(false);

      // Control: identical approach, but on the road that leads into this intersection.
      const control = spawn(eastbound(AT_LINE));
      expect(sut(control)).toBe(false);
      expect(claimed(control)).toBe(true);
      expect(intersection.claims).toHaveLength(1); // only the control claimed
    });
  });

  describe("claiming", () => {
    it("lets an approaching car through without claiming until it reaches the line", () => {
      const car = spawn(eastbound(APPROACHING));
      expect(sut(car)).toBe(false);
      expect(intersection.claims).toHaveLength(0);
    });

    it("claims the box when a car reaches the stop line and the way is clear", () => {
      const car = spawn(eastbound(AT_LINE));
      expect(sut(car)).toBe(false);
      expect(intersection.claims).toHaveLength(1);
      const expectedClaim: Claim = {
        carId: car.id,
        entered: false,
        movement: { direction: TurningDirection.DEFAULT, heading: 0, laneIndex: 1 },
      };
      expect(intersection.claims[0]).toStrictEqual(expectedClaim);
    });

    it("does not duplicate the claim on later frames", () => {
      const car = spawn(eastbound(AT_LINE));
      sut(car);
      expect(sut(car)).toBe(false);
      expect(sut(car)).toBe(false);
      expect(intersection.claims).toHaveLength(1);
    });

    it("lets a car already in the intersection through and registers it if it had no claim", () => {
      const north = spawn(northbound(AT_LINE));
      sut(north); // cross traffic holds a claim

      const east = spawn(eastbound(0, { x: INTERSECTION.x })); // already inside the box
      expect(sut(east)).toBe(false);
      const claim = intersection.claims.find((c) => c.carId === east.id);
      const expectedClaim: Claim = {
        carId: 2,
        entered: true,
        movement: { direction: TurningDirection.DEFAULT, heading: 0, laneIndex: 1 },
      };

      expect(claim).toStrictEqual(expectedClaim);
    });
  });

  describe("traffic lights", () => {
    it("never claims on red", () => {
      const car = spawn(eastbound(AT_LINE));
      expect(sut(car, false)).toBe(false); // the light, not this function, stops the car
      expect(intersection.claims).toHaveLength(0);
    });

    it("gives up an unused claim when the light turns red", () => {
      const car = spawn(eastbound(AT_LINE));
      sut(car);
      expect(intersection.claims).toHaveLength(1);

      sut(car, false);
      expect(intersection.claims).toHaveLength(0);
    });

    it("never stops a car that is already in the box, even on red", () => {
      const car = spawn(eastbound(0, { x: INTERSECTION.x }));
      expect(sut(car, false)).toBe(false);
    });
  });

  describe("conflicting movements", () => {
    it("makes crossing traffic wait while another car holds the box", () => {
      const north = spawn(northbound(AT_LINE));
      expect(sut(north)).toBe(false);

      const east = spawn(eastbound(AT_LINE));
      expect(sut(east)).toBe(true);
      expect(intersection.claims).toHaveLength(1); // the waiting car did not claim
    });

    it("makes a car wait from further back, not just at the line", () => {
      const north = spawn(northbound(AT_LINE));
      sut(north);

      const east = spawn(eastbound(APPROACHING));
      expect(sut(east)).toBe(true); // lets it brake early and smoothly
    });

    it("lets opposing straight traffic through together", () => {
      const east = spawn(eastbound(AT_LINE));
      const west = spawn(westbound(AT_LINE));

      expect(sut(east)).toBe(false);
      expect(sut(west)).toBe(false);
      expect(intersection.claims).toHaveLength(2);
    });

    it("lets a following car in the same lane through while the leader is still crossing", () => {
      const leader = spawn(eastbound(AT_LINE));
      sut(leader);

      const follower = spawn(eastbound(AT_LINE + 25));
      expect(sut(follower)).toBe(false);
      expect(intersection.claims).toHaveLength(1);
    });

    it("releases cross traffic once the holder has entered and fully left", () => {
      const north = spawn(northbound(AT_LINE));
      sut(north);
      const east = spawn(eastbound(AT_LINE));

      north.y = INTERSECTION.y; // in the middle of the intersection
      expect(sut(east)).toBe(true);

      north.y = INTERSECTION.y + HALF_HEIGHT;
      expect(sut(east)).toBe(false);
      expect(intersection.claims.map((c) => c.carId)).toEqual([east.id]);
    });

    it("drops the claim of a car that was removed from the simulation", () => {
      const north = spawn(northbound(AT_LINE));
      sut(north);
      const east = spawn(eastbound(AT_LINE));
      expect(sut(east)).toBe(true);

      state.cars.splice(state.cars.indexOf(north), 1);

      expect(sut(east)).toBe(false);
      expect(intersection.claims.some((c) => c.carId === north.id)).toBe(false);
    });
  });

  describe("space beyond the intersection", () => {
    it("waits when a stopped car leaves too little room in the exit lane", () => {
      spawn(stoppedCar(3));
      const car = spawn(eastbound(AT_LINE));
      expect(sut(car)).toBe(true);
      expect(intersection.claims).toHaveLength(0); // a car that can't leave must not claim the intersection
    });

    it("goes when there is just enough room for the whole car", () => {
      spawn(stoppedCar(CAR_CENTRE + 1));
      const car = spawn(eastbound(AT_LINE));
      expect(sut(car)).toBe(false);
    });

    it("goes when the stopped car is far enough down the exit lane", () => {
      spawn(stoppedCar(200));
      expect(sut(spawn(eastbound(AT_LINE)))).toBe(false);
    });

    it("ignores moving traffic in the exit lane", () => {
      spawn(stoppedCar(2, { speed: SLOW_SPEED_THRESHOLD + 1 }));
      expect(sut(spawn(eastbound(AT_LINE)))).toBe(false);
    });

    it("ignores a stopped car heading the opposite way", () => {
      spawn(stoppedCar(2, { angle: ANGLE.west }));
      expect(sut(spawn(eastbound(AT_LINE)))).toBe(false);
    });

    it("ignores a stopped car in the neighbouring lane", () => {
      spawn(stoppedCar(2, { laneIndex: 0, y: INTERSECTION.y + 4 }));
      expect(sut(spawn(eastbound(AT_LINE)))).toBe(false);
    });

    it("counts space already promised to a cleared car heading for the same exit", () => {
      // Room for one car (needed + 5 spare), but not for two.
      spawn(stoppedCar(CAR_CENTRE + 5));

      const first = spawn(eastbound(AT_LINE));
      expect(sut(first)).toBe(false); // claims the space

      const second = spawn(eastbound(STOP_LINE + 25));
      expect(sut(second)).toBe(true);
    });
    it("checks the exit lane of a turn, not the car's current heading", () => {
      spawn(
        stoppedCar(0, {
          angle: ANGLE.south,
          laneIndex: 1,
          x: minX(INTERSECTION) + 4,
          y: minY(INTERSECTION),
        })
      );

      const rightTurner = spawn(
        eastbound(APPROACHING, { laneIndex: 1, turning: createTurningRight() })
      );
      expect(sut(rightTurner)).toBe(true);

      const straight = spawn(eastbound(AT_LINE + 20, { laneIndex: 1 })); // same approach, but exits east
      expect(sut(straight)).toBe(false);
    });

    it("is not blocked by a stopped car in the lane straight ahead when turning away from it", () => {
      spawn(stoppedCar(2)); // blocks the eastbound exit only
      const rightTurner = spawn(eastbound(AT_LINE, { turning: createTurningRight() }));
      expect(sut(rightTurner)).toBe(false);
    });
  });
});
