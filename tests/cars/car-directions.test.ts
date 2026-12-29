import type { ChangeLaneScheduler } from "../../src/cars/car.types";
import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { updateCarDirections } from "../../src/cars/car-directions";
import { createChangeLaneScheduler } from "../../src/cars/change-lane-scheduler";
import { getCarLane } from "../../src/cars/lane-centre-position";
import { ANGLE } from "../../src/cars/spawn";
import { IntersectionNotFoundError } from "../../src/errors/errors";
import { TurningDirection } from "../../src/state";
import { isOnAvenue } from "../../src/utils/utils";
import { mockCar, mockIntersections, mockMapConfig, mockState } from "./mocks";

vi.mock("../../src/cars/lane-centre-position", () => ({
  getCarLane: vi.fn(),
}));

interface Approach {
  car: Partial<Car>;
  name: string;
  turns: Turn[];
}

interface DirectionCase {
  car: Partial<Car>;
  carLane: number;
  expectedDecisionMade: boolean;
  // undefined means the direction should not change
  expectedDirection?: TurningDirection;
  name: string;
  // consumed in order by Math.random, one per expected call
  randomValues: number[];
  wasAlreadyDecided: boolean;
}

interface Turn {
  carOverrides?: Partial<Car>;
  direction: TurningDirection;
  lane: number;
}

const TURN = [0.1];
const STRAIGHT = [0.9];

const LEFT: Turn = { direction: TurningDirection.LEFT, lane: 0 };
const RIGHT: Turn = { direction: TurningDirection.RIGHT, lane: 1 };
const RIGHT_FROM_LANE_INDEX_1: Turn = { ...RIGHT, carOverrides: { laneIndex: 1 } };

const APPROACHES: Approach[] = [
  {
    car: { angle: ANGLE.east, avenueIndex: 2, streetIndex: 1, y: 205 },
    name: "east, last intersection",
    turns: [LEFT, RIGHT_FROM_LANE_INDEX_1],
  },
  {
    car: { angle: ANGLE.west, avenueIndex: 1, streetIndex: 0 },
    name: "west",
    turns: [LEFT, RIGHT_FROM_LANE_INDEX_1],
  },
  {
    car: { angle: ANGLE.north, avenueIndex: 0, streetIndex: 1 },
    name: "north, right turn",
    turns: [RIGHT],
  },
  {
    car: { angle: ANGLE.north, avenueIndex: 0, streetIndex: 2 },
    name: "north, left turn",
    turns: [LEFT],
  },
  {
    car: { angle: ANGLE.south, avenueIndex: 1, streetIndex: 2 },
    name: "south, right turn",
    turns: [RIGHT],
  },
  {
    car: { angle: ANGLE.south, avenueIndex: 1, streetIndex: 1 },
    name: "south, left turn",
    turns: [LEFT],
  },
];

function buildCases({ car, turns }: Approach): DirectionCase[] {
  const positions = getTestPositions(
    car,
    { ...mockState, intersections: mockIntersections },
    mockMapConfig
  );
  const travelAxis = isOnAvenue({ ...mockCar, ...car }.angle) ? "y" : "x";
  const carAt = (position: number): Partial<Car> => ({ ...car, [travelAxis]: position });

  const inZone = carAt(positions.inDecisionZone);
  const beforeZone = carAt(positions.beforeDecisionZone);
  const afterExit = carAt(positions.afterIntersectionExit);

  const noDecision = {
    carLane: 0,
    expectedDecisionMade: false,
    randomValues: [],
    wasAlreadyDecided: false,
  };

  const turnCases = turns.map(({ carOverrides, direction, lane }) => ({
    car: { ...inZone, ...carOverrides },
    carLane: lane,
    expectedDecisionMade: true,
    expectedDirection: direction,
    name: `turns ${direction} from lane ${String(lane)}`,
    randomValues: TURN,
    wasAlreadyDecided: false,
  }));

  return [
    ...turnCases,
    {
      ...noDecision,
      car: inZone,
      expectedDecisionMade: true,
      name: "goes straight from lane 0",
      randomValues: STRAIGHT,
    },
    {
      ...noDecision,
      car: { ...inZone, laneIndex: 0 },
      carLane: 1,
      expectedDecisionMade: true,
      name: "goes straight from lane 1",
      randomValues: STRAIGHT,
    },

    { ...noDecision, car: beforeZone, name: "does nothing before the decision zone" },
    { ...noDecision, car: afterExit, name: "does nothing after leaving the intersection" },
    {
      ...noDecision,
      car: afterExit,
      name: "resets the decision flag after leaving the intersection",
      wasAlreadyDecided: true,
    },
    {
      ...noDecision,
      car: inZone,
      expectedDecisionMade: true,
      name: "does not decide twice",
      wasAlreadyDecided: true,
    },
  ];
}

function getTestPositions(carOverrides: Partial<Car>, state: State, mapConfig: MapConfig) {
  const car: Car = { ...mockCar, ...carOverrides };
  const onAvenue = isOnAvenue(car.angle);
  const isPositive = car.angle === (onAvenue ? ANGLE.north : ANGLE.east);
  const travelSign = isPositive ? 1 : -1;
  const crossRoadWidth = onAvenue ? mapConfig.streetWidth : mapConfig.avenueWidth;

  const intersection = state.intersections[car.avenueIndex]?.[car.streetIndex];
  if (!intersection) {
    throw new IntersectionNotFoundError(car.avenueIndex, car.streetIndex);
  }

  const stopLine = intersection.stopLine[car.angle];
  if (!stopLine) {
    throw new Error(`Stop line not found for angle ${String(car.angle)}`);
  }

  const turnZone = intersection.turnZone[car.angle];
  if (!turnZone) {
    throw new Error(`Turn zone not found for angle ${String(car.angle)}`);
  }

  return {
    afterIntersectionExit: stopLine.position + travelSign * crossRoadWidth + travelSign,
    beforeDecisionZone: turnZone.position - travelSign,
    inDecisionZone: turnZone.position + travelSign,
  };
}

const groups = APPROACHES.map((approach) => ({
  cases: buildCases(approach),
  name: approach.name,
}));

describe("updateCarDirections", () => {
  let state: State;
  let mapConfig: MapConfig;
  let changeLaneScheduler: ChangeLaneScheduler;

  beforeEach(() => {
    vi.clearAllMocks();
    state = { ...mockState, intersections: mockIntersections };
    mapConfig = { ...mockMapConfig };
    changeLaneScheduler = createChangeLaneScheduler();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe.each(groups)("$name", ({ cases }) => {
    it.each(cases)("$name", (testCase) => {
      vi.mocked(getCarLane).mockReturnValue(testCase.carLane);

      const car: Car = {
        ...mockCar,
        ...testCase.car,
        turning: { ...mockCar.turning, isDecisionMade: testCase.wasAlreadyDecided },
      };
      const initialDirection = car.turning.direction;
      state.cars = [car];

      const randomSpy = vi.spyOn(Math, "random");
      testCase.randomValues.forEach((value) => randomSpy.mockReturnValueOnce(value));

      updateCarDirections(state, mapConfig, changeLaneScheduler);

      expect(car.turning.isDecisionMade).toBe(testCase.expectedDecisionMade);
      expect(car.turning.direction).toBe(testCase.expectedDirection ?? initialDirection);
      expect(randomSpy).toHaveBeenCalledTimes(testCase.randomValues.length);
    });
  });
});
