import type { Car, State } from "../../src/state";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { updateCarDirections } from "../../src/cars/car-directions";
import { ANGLE } from "../../src/cars/spawn";
import { IntersectionNotFoundError } from "../../src/errors/errors";
import { TurningDirection } from "../../src/state";
import { isOnAvenue } from "../../src/utils/utils";
import { mockCar as mockCarAlias, mockIntersections, mockState as mockStateAlias } from "./mocks";

interface DirectionCase extends Outcome {
  alreadyDecided: boolean;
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
  AFTER_DECISION_ZONE: number;
  BEFORE_DECISION_ZONE: number;
  END_OF_DECISION_ZONE: number;
  IN_DECISION_ZONE: number;
}

function createZones(state: State, car: Car): Zones {
  const onAvenue = isOnAvenue(car.angle);
  const isPositive = onAvenue ? car.angle === ANGLE.north : car.angle === ANGLE.east;
  const direction = isPositive ? 1 : -1;

  const intersection = state.intersections[car.avenueIndex]?.[car.streetIndex];

  if (!intersection) {
    throw new IntersectionNotFoundError(car.avenueIndex, car.streetIndex);
  }

  const stopLine = intersection.stopLine[car.angle];
  if (!stopLine) {
    throw new Error(`Stop line not found for angle ${car.angle}`);
  }

  const turnZone = intersection.turnZone[car.angle];
  if (!turnZone) {
    throw new Error(`Turn zone not found for angle ${car.angle}`);
  }

  return {
    AFTER_DECISION_ZONE: stopLine.position + direction,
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
  alreadyDecided = false
): DirectionCase => ({ alreadyDecided, carOverrides, name, ...outcome });

function makeCasesAvenue(
  AXIS: Zones,
  turnDirection: TurningDirection,
  carOverrides: Partial<Car> = {}
) {
  const turnFn: Outcome =
    turnDirection === TurningDirection.LEFT ? turnsLeftOnAvenue : turnsRightOnAvenue;

  const inZone: Partial<Car> = { ...carOverrides, y: AXIS.IN_DECISION_ZONE };
  const before: Partial<Car> = { ...carOverrides, y: AXIS.BEFORE_DECISION_ZONE };
  const after: Partial<Car> = { ...carOverrides, y: AXIS.AFTER_DECISION_ZONE };

  return [
    makeCase("turn " + turnDirection, inZone, turnFn),
    makeCase("goes straight", inZone, goesStraight),
    makeCase("does nothing before the decision point", before, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION, true),
    makeCase("does nothing if a decision was already made", inZone, ALREADY_DECIDED, true),
  ];
}

function makeCasesStreet(AXIS: Zones, carOverrides: Partial<Car> = {}) {
  const inZone: Partial<Car> = { ...carOverrides, x: AXIS.IN_DECISION_ZONE };
  const before: Partial<Car> = { ...carOverrides, x: AXIS.BEFORE_DECISION_ZONE };
  const after: Partial<Car> = { ...carOverrides, x: AXIS.AFTER_DECISION_ZONE };

  return [
    makeCase("turns left", inZone, turnsLeft),
    makeCase("turns right", inZone, turnsRight),
    makeCase("goes straight", inZone, goesStraight),
    makeCase("does nothing before the decision point", before, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION),
    makeCase("does nothing just after stop line buffer", after, NO_DECISION, true),
    makeCase("does nothing if a decision was already made", inZone, ALREADY_DECIDED, true),
  ];
}

const NORTH = { angle: ANGLE.north, avenueIndex: 0, streetIndex: 1 };
const NORTH2 = { angle: ANGLE.north, avenueIndex: 0, streetIndex: 2 };
const SOUTH = { angle: ANGLE.south, avenueIndex: 1, streetIndex: 2 };
const SOUTH2 = { angle: ANGLE.south, avenueIndex: 1, streetIndex: 1 };

const WEST = { angle: ANGLE.west, avenueIndex: 1, streetIndex: 0 };

const EAST_LAST = { angle: ANGLE.west, avenueIndex: 2, streetIndex: 1 };

const data: Record<string, Zones> = {
  "east-last": createZones(
    { ...mockStateAlias, intersections: mockIntersections },
    { ...mockCarAlias, ...EAST_LAST }
  ),
  north: createZones(
    { ...mockStateAlias, intersections: mockIntersections },
    { ...mockCarAlias, ...NORTH }
  ),
  "north-turn-left": createZones(
    { ...mockStateAlias, intersections: mockIntersections },
    { ...mockCarAlias, ...NORTH2 }
  ),
  south: createZones(
    { ...mockStateAlias, intersections: mockIntersections },
    { ...mockCarAlias, ...SOUTH }
  ),
  south2: createZones(
    { ...mockStateAlias, intersections: mockIntersections },
    { ...mockCarAlias, ...SOUTH2 }
  ),

  west: createZones(
    { ...mockStateAlias, intersections: mockIntersections },
    { ...mockCarAlias, ...WEST }
  ),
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

  beforeEach(() => {
    vi.clearAllMocks();
    mockState = { ...mockStateAlias, intersections: mockIntersections };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe.each(groups)("$name", ({ cases }) => {
    it.each(cases)("$name", (testCase) => {
      const car: Car = {
        ...mockCarAlias,
        ...testCase.carOverrides,
        turning: {
          ...mockCarAlias.turning,
          isDecisionMade: testCase.alreadyDecided ?? false,
        },
      };
      const initialDirection = car.turning.direction;

      mockState.cars = [car];

      const randomSpy = vi.spyOn(Math, "random");
      testCase.randomValues.forEach((value) => randomSpy.mockReturnValueOnce(value));

      updateCarDirections(mockState);

      expect(car.turning.isDecisionMade).toBe(testCase.expectedDecisionMade);
      expect(car.turning.direction).toBe(
        testCase.expectedDirection === "unchanged" ? initialDirection : testCase.expectedDirection
      );
      expect(randomSpy).toHaveBeenCalledTimes(testCase.expectedRandomCalls);
    });
  });
});
