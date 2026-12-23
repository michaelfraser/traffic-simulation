import type { Movement, MovementPath } from "../../src/intersection/utils";
import type { Car, Coordinate, Intersection, State } from "../../src/state";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { LANE_HALF_WIDTH } from "../../src/config";
import { getPath } from "../../src/intersection/geometry";
import { isExitBlocked } from "../../src/intersection/is-exit-blocked";
import { TurningDirection } from "../../src/state";
import { mockIntersections, mockState } from "../cars/mocks";
import { makeCar, setId, stoppedCar as stoppedCarDefault } from "../utils";

vi.mock("../../src/intersection/geometry", () => ({
  getPath: vi.fn(),
}));

interface ClaimCase {
  claimant: "other" | "removed" | "self";
  expected: boolean;
  movement: Movement;
  name: string;
}

interface StoppedCarCase {
  expected: boolean;
  name: string;
  override: Partial<Car>;
}

const INTERSECTION = mockIntersections[0]![0]!;

const mockMovement: Movement = {
  direction: TurningDirection.DEFAULT,
  heading: ANGLE.east,
  laneIndex: 1,
};

const exit: Coordinate = { x: 120, y: 105.5 };
const blockingPosition: Coordinate = { x: exit.x + 2, y: 105 };
const carLength = makeCar().length;
const spaceNeeded = carLength / 2;

const stoppedCarCases: StoppedCarCase[] = [
  { expected: true, name: "leaves too little room", override: {} },
  { expected: true, name: "is at the speed threshold", override: { speed: 0.2 } },
  { expected: true, name: "is just over the entry", override: { x: exit.x - 1 } },
  { expected: true, name: "is half a length short", override: { x: exit.x - carLength } },
  { expected: false, name: "is further back than that", override: { x: exit.x - carLength - 1 } },
  { expected: false, name: "leaves exactly enough room", override: { x: exit.x + spaceNeeded } },
  { expected: false, name: "is moving", override: { speed: 5 } },
  { expected: false, name: "is in another lane index", override: { laneIndex: 0 } },
  { expected: false, name: "faces another way", override: { angle: ANGLE.west } },
  { expected: false, name: "is too far to the side", override: { y: exit.y + LANE_HALF_WIDTH + 1 } },
];

const claimCases: ClaimCase[] = [
  { claimant: "other", expected: true, movement: mockMovement, name: "uses up the room" },
  {
    claimant: "self",
    expected: false,
    movement: mockMovement,
    name: "belongs to the car being checked",
  },
  {
    claimant: "removed",
    expected: false,
    movement: mockMovement,
    name: "belongs to a removed car",
  },
  {
    claimant: "other",
    expected: false,
    movement: { ...mockMovement, heading: ANGLE.north },
    name: "has another exit heading",
  },
  {
    claimant: "other",
    expected: false,
    movement: { ...mockMovement, laneIndex: 0 },
    name: "uses another lane index",
  },
];

describe("isExitBlocked", () => {
  let intersection: Intersection;
  let state: State;

  /** Subject under test - mimics one tick for one car, rebuild the lookup then decide. */
  const sut = (car: Car) => {
    state.carsById = new Map(state.cars.map((c) => [c.id, c]));
    return isExitBlocked(state, intersection, car, mockMovement);
  };

  function spawn(car: Car): Car {
    state.cars.push(car);
    return car;
  }

  const spawnStoppedCar = (override: Partial<Car> = {}) =>
    spawn(stoppedCarDefault(INTERSECTION, 0, { ...blockingPosition, ...override }));

  beforeEach(() => {
    setId();
    intersection = { ...INTERSECTION, claims: [] };
    state = { ...mockState, cars: [], carsById: new Map() };
    vi.mocked(getPath).mockReturnValue({ end: exit } as MovementPath);
  });

  it.each(stoppedCarCases)("stopped car that $name -> $expected", ({ expected, override }) => {
    const car = spawn(makeCar());
    spawnStoppedCar(override);

    expect(sut(car)).toBe(expected);
  });

  it("ignores the car being checked", () => {
    const car = spawnStoppedCar();

    expect(sut(car)).toBe(false);
  });

  it.each(claimCases)("claim that $name -> $expected", ({ claimant, expected, movement }) => {
    const car = spawn(makeCar());
    spawnStoppedCar({ x: exit.x + spaceNeeded + 1 });
    expect(sut(car)).toBe(false);

    const claimingCars = {
      // Moving, so it only counts through its claim.
      other: spawn(makeCar({ speed: 5 })),
      // Never spawned, so it is missing from carsById.
      removed: makeCar(),
      self: car,
    };
    intersection.claims = [{ carId: claimingCars[claimant].id, entered: false, movement }];

    expect(sut(car)).toBe(expected);
  });
});
