import type { MapConfig } from "../../src/config";
import type { Car, State } from "../../src/state";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { updateCarDirections } from "../../src/cars/car-directions";
import { getCarLane } from "../../src/cars/lane-centre-position";
import { ANGLE } from "../../src/cars/spawn";
import { IntersectionNotFoundError } from "../../src/errors/errors";
import { TurningDirection } from "../../src/state";
import { isOnAvenue } from "../../src/utils/utils";
import {
  mockCar as mockCarAlias,
  mockIntersections,
  mockMapConfig as mockMapConfigAlias,
  mockState as mockStateAlias,
} from "./mocks";

vi.mock("../../src/cars/lane-centre-position", () => ({
  getCarLane: vi.fn(),
}));

interface DirectionCase extends Outcome {
  alreadyDecided: boolean;
  carLane: number;
  carOverrides: Partial<Car>;
  name: string;
}

// What a case expects; randomValues are consumed in order by Math.random.
interface Outcome {
  expectedDecisionMade: boolean;
  expectedDirection: "unchanged" | TurningDirection;
  expectedRandomCalls: number;
  randomValues: number[];
}

interface Zones {
  AFTER_INTERSECTION_EXIT: number;
  BEFORE_DECISION_ZONE: number;
  END_OF_DECISION_ZONE: number;
  IN_DECISION_ZONE: number;
}

const createTestZones = (carOverrides: Partial<Car>): Zones => {
  return createZones({ ...mockStateAlias, intersections: mockIntersections }, mockMapConfigAlias, {
    ...mockCarAlias,
    ...carOverrides,
  });
};

function createZones(state: State, mapConfig: MapConfig, car: Car): Zones {
  const onAvenue = isOnAvenue(car.angle);
  const isPositive = onAvenue ? car.angle === ANGLE.north : car.angle === ANGLE.east;
  const direction = isPositive ? 1 : -1;

  const buffer = direction * (onAvenue ? mapConfig.streetWidth : mapConfig.avenueWidth);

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
    AFTER_INTERSECTION_EXIT: stopLine.position + buffer + direction,
    BEFORE_DECISION_ZONE: turnZone.position - direction,
    END_OF_DECISION_ZONE: stopLine.position,
    IN_DECISION_ZONE: turnZone.position + direction,
  };
}

// Outcome builders
const NO_DECISION: Outcome = {
  expectedDecisionMade: false,
  expectedDirection: "unchanged",
  expectedRandomCalls: 0,
  randomValues: [],
};



const ALREADY_DECIDED: Outcome = { ...NO_DECISION, expectedDecisionMade: true };

const decides = (
  expectedDirection: Outcome["expectedDirection"],
  randomValues: number[]
): Outcome => ({
  expectedDecisionMade: true,
  expectedDirection,
  expectedRandomCalls: randomValues.length,
  randomValues,
});

const turnsLeft = decides(TurningDirection.LEFT, [0.1, 0.1]); // turn: yes, left
const turnsRight = decides(TurningDirection.RIGHT, [0.1, 0.8]); // turn: yes, right

const turnsLeftOnAvenue = decides(TurningDirection.LEFT, [0.1]); // turn: yes
const turnsRightOnAvenue = decides(TurningDirection.RIGHT, [0.1]); // turn: yes

const goesStraight = decides("unchanged", [0.9]); // turn: no

const makeCase = (
  name: string,
  carOverrides: Partial<Car>,
  outcome: Outcome,
  carLane = 0,
  alreadyDecided = false,
): DirectionCase => ({ alreadyDecided, carOverrides, name, ...outcome, carLane });

function makeCasesAvenue(
  AXIS: Zones,
  turnDirection: TurningDirection,
  carOverrides: Partial<Car> = {}
) {
  const turnFn: Outcome =
    turnDirection === TurningDirection.LEFT ? turnsLeftOnAvenue : turnsRightOnAvenue;

  const carLane = turnDirection === TurningDirection.LEFT ? 0 : 1;


  const inZone: Partial<Car> = { ...carOverrides, y: AXIS.IN_DECISION_ZONE };
  const before: Partial<Car> = { ...carOverrides, y: AXIS.BEFORE_DECISION_ZONE };
  const after: Partial<Car> = { ...carOverrides, y: AXIS.AFTER_INTERSECTION_EXIT };

  return [
    makeCase("turn " + turnDirection, inZone, turnFn, carLane),
    makeCase("goes straight", inZone, goesStraight),
    makeCase("does nothing before the decision point", before, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION, 0, true),
    makeCase("does nothing if a decision was already made", inZone, ALREADY_DECIDED, 0, true),
  ];
}

function makeCasesStreet(AXIS: Zones, carOverrides: Partial<Car> = {}) {
  const inZone: Partial<Car> = { ...carOverrides, x: AXIS.IN_DECISION_ZONE };
  const before: Partial<Car> = { ...carOverrides, x: AXIS.BEFORE_DECISION_ZONE };
  const after: Partial<Car> = { ...carOverrides, x: AXIS.AFTER_INTERSECTION_EXIT };

  return [
    makeCase("turns left", inZone, turnsLeft, 0),
    makeCase("turns right", inZone, turnsRight, 1),
    makeCase("goes straight", inZone, goesStraight),
    makeCase("does nothing before the decision point", before, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION, 0, true),
    makeCase("does nothing if a decision was already made", inZone, ALREADY_DECIDED, 0, true),
  ];
}

const NORTH = { angle: ANGLE.north, avenueIndex: 0, streetIndex: 1 };
const NORTH2 = { angle: ANGLE.north, avenueIndex: 0, streetIndex: 2 };
const SOUTH = { angle: ANGLE.south, avenueIndex: 1, streetIndex: 2 };
const SOUTH2 = { angle: ANGLE.south, avenueIndex: 1, streetIndex: 1 };

const WEST = { angle: ANGLE.west, avenueIndex: 1, streetIndex: 0 };

const EAST_LAST = { angle: ANGLE.east, avenueIndex: 2, streetIndex: 1, y: 205};

type ZoneKey = "east-last" | "north" | "north-turn-left" | "south2" | "south" | "west";

const data: Record<ZoneKey, Zones> = {
  "east-last": createTestZones(EAST_LAST),
  north: createTestZones(NORTH),
  "north-turn-left": createTestZones(NORTH2),
  south: createTestZones(SOUTH),
  south2: createTestZones(SOUTH2),
  west: createTestZones(WEST),
};

const groups = [
  {
    cases: makeCasesStreet(data["east-last"], { ...EAST_LAST }),
    name: "east last intersection",
  },
  { cases: makeCasesStreet(data.west, { ...WEST }), name: "west" },
  { cases: makeCasesAvenue(data.north, TurningDirection.RIGHT, { ...NORTH }), name: "north" },
  {
    cases: makeCasesAvenue(data["north-turn-left"], TurningDirection.LEFT, { ...NORTH2 }),
    name: "north",
  },

  {
    cases: makeCasesAvenue(data.south, TurningDirection.RIGHT, { ...SOUTH }),
    name: "south right",
  },
  {
    cases: makeCasesAvenue(data.south2, TurningDirection.LEFT, { ...SOUTH2 }),
    name: "south left",
  },
];

describe("updateCarDirections", () => {
  let mockState: State;
  let mockMapConfig: MapConfig;

  beforeEach(() => {
    vi.clearAllMocks();
    mockState = { ...mockStateAlias, intersections: mockIntersections };
    mockMapConfig = {...mockMapConfigAlias}
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe.each(groups)("$name", ({ cases }) => {
    it.each(cases)("$name", (testCase) => {

    vi.mocked(getCarLane).mockReturnValue(testCase.carLane);

      const car: Car = {
        ...mockCarAlias,
        ...testCase.carOverrides,
        turning: {
          ...mockCarAlias.turning,
          isDecisionMade: testCase.alreadyDecided,
        },
      };
      const initialDirection = car.turning.direction;

      mockState.cars = [car];

      const randomSpy = vi.spyOn(Math, "random");
      testCase.randomValues.forEach((value) => randomSpy.mockReturnValueOnce(value));

      updateCarDirections(mockState, mockMapConfig);

      expect(car.turning.isDecisionMade).toBe(testCase.expectedDecisionMade);
      expect(car.turning.direction).toBe(
        testCase.expectedDirection === "unchanged" ? initialDirection : testCase.expectedDirection
      );
      expect(randomSpy).toHaveBeenCalledTimes(testCase.expectedRandomCalls);
    });
  });
});
