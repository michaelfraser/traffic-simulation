import type { Movement } from "../../src/intersection/utils";
import type { Intersection } from "../../src/state";

import { beforeEach, describe, expect, it } from "vitest";

import { ANGLE } from "../../src/cars/spawn";
import { conflicts } from "../../src/intersection/geometry";
import { geometry } from "../../src/intersection/utils";
import { TurningDirection } from "../../src/state";
import { mockIntersections } from "../cars/mocks";

interface TestCase {
  movement: Movement;
  name: string;
}

const testCases: TestCase[] = [
  {
    movement: { direction: TurningDirection.DEFAULT, heading: ANGLE.east, laneIndex: 0 },
    name: "straight movement",
  },
  {
    movement: { direction: TurningDirection.DEFAULT, heading: ANGLE.east, laneIndex: 1 },
    name: "straight movement laneIndex: 1",
  },
  {
    movement: { direction: TurningDirection.LEFT, heading: ANGLE.east, laneIndex: 0 },
    name: "left turn",
  },
  {
    movement: { direction: TurningDirection.RIGHT, heading: ANGLE.east, laneIndex: 1 },
    name: "right turn",
  },
  {
    movement: { direction: TurningDirection.DEFAULT, heading: ANGLE.south, laneIndex: 0 },
    name: "crossing straight",
  },
];

const MOCK_INTERSECTION: Intersection = mockIntersections[0]![0]!;

describe("conflicts", () => {
  beforeEach(() => {
    geometry.delete(MOCK_INTERSECTION);
  });

  const movementOf = (name: string): Movement => {
    const found = testCases.find((c) => c.name === name);
    if (!found) throw new Error(`unknown case: ${name}`);
    return found.movement;
  };

  const straight = (heading: Movement["heading"], laneIndex = 0): Movement => ({
    direction: TurningDirection.DEFAULT,
    heading,
    laneIndex,
  });

  it.each([
    { a: "straight movement", b: "crossing straight", expected: true },
    { a: "straight movement", b: "right turn", expected: false },
  ])("returns $expected for $a vs $b, symmetrically, and caches the pair", ({ a, b, expected }) => {
    const ma = movementOf(a);
    const mb = movementOf(b);

    expect(geometry.get(MOCK_INTERSECTION)).toBeUndefined();

    expect(conflicts(MOCK_INTERSECTION, ma, mb)).toBe(expected);
    expect(geometry.get(MOCK_INTERSECTION)?.conflicts.size).toBe(1);

    // reversed arguments hit the same order-independent pair key: same answer, no new entry
    expect(conflicts(MOCK_INTERSECTION, mb, ma)).toBe(expected);
    expect(geometry.get(MOCK_INTERSECTION)?.conflicts.size).toBe(1);
  });

  it.each([
    { a: "straight movement", b: "left turn" },
    { a: "straight movement laneIndex: 1", b: "right turn" },
  ])("leaves $a vs $b in the same lane to car-following", ({ a, b }) => {
    expect(conflicts(MOCK_INTERSECTION, movementOf(a), movementOf(b))).toBe(false);
    expect(conflicts(MOCK_INTERSECTION, movementOf(b), movementOf(a))).toBe(false);
  });

  it("does not conflict with an identical movement", () => {
    const m = movementOf("left turn");
    expect(conflicts(MOCK_INTERSECTION, m, m)).toBe(false);
  });

  it("does not cache same-lane pairs", () => {
    conflicts(MOCK_INTERSECTION, movementOf("straight movement"), movementOf("left turn"));
    expect(geometry.get(MOCK_INTERSECTION)).toBeUndefined();
  });

  it.each([
    { a: ANGLE.east, b: ANGLE.north, name: "eastbound vs northbound" },
    { a: ANGLE.west, b: ANGLE.south, name: "westbound vs southbound" },
    { a: ANGLE.west, b: ANGLE.north, name: "westbound vs northbound" },
  ])("detects crossing traffic: $name", ({ a, b }) => {
    expect(conflicts(MOCK_INTERSECTION, straight(a), straight(b))).toBe(true);
  });

  it.each([
    { a: ANGLE.east, b: ANGLE.west, name: "east and west" },
    { a: ANGLE.north, b: ANGLE.south, name: "north and south" },
  ])("lets opposing straight traffic pass: $name", ({ a, b }) => {
    expect(conflicts(MOCK_INTERSECTION, straight(a), straight(b))).toBe(false);
  });

  it("caches each different pair separately", () => {
    conflicts(MOCK_INTERSECTION, straight(ANGLE.east), straight(ANGLE.south));
    conflicts(MOCK_INTERSECTION, straight(ANGLE.east), straight(ANGLE.west));
    expect(geometry.get(MOCK_INTERSECTION)?.conflicts.size).toBe(2);
  });
    
});
