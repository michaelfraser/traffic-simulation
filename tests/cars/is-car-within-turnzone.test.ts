import type { AxisPosition, Car } from "../../src/state";

import { describe, expect, it } from 'vitest';

import { isCarWithinTurnZone } from '../../src/cars/car-directions';
import { ANGLE } from '../../src/cars/spawn';

type Axis = 'x' | 'y';

// Value placed on the axis the function should NOT be reading.
const OFF_AXIS_NOISE = 9999;

const makeCar = (angle: Car['angle'], axis: Axis, value: number, offAxis = OFF_AXIS_NOISE): Car =>
  ({
    angle,
    x: axis === 'x' ? value : offAxis,
    y: axis === 'y' ? value : offAxis,
  }) as Car;

const line = (position: number): AxisPosition => ({ position });

/**
 * Data provider 1: one fixture per travel direction.
 * north/east travel toward increasing values, south/west toward decreasing values,
 * so the turn zone sits "behind" the stop line in each case.
 * (Assumes isOnAvenue() is true for north/south, i.e. they read car.y.)
 */
const directions = [
  { angle: ANGLE.north, axis: 'y', name: 'north', stopLine: 200, turnZone: 100 },
  { angle: ANGLE.east, axis: 'x', name: 'east', stopLine: 200, turnZone: 100 },
  { angle: ANGLE.south, axis: 'y', name: 'south', stopLine: 100, turnZone: 200 },
  { angle: ANGLE.west, axis: 'x', name: 'west', stopLine: 100, turnZone: 200 },
] as const;

/**
 * Data provider 2: where the car is, measured in distance travelled past the turn zone
 * (negative = hasn't reached it yet). The zone is 100 units long.
 */
const scenarios = [
  { expected: false, label: 'well before the turn zone', travelled: -50 },
  { expected: false, label: 'just before the turn zone', travelled: -1 },
  { expected: true, label: 'exactly on the turn zone', travelled: 0 },
  { expected: true, label: 'between turn zone and stop line', travelled: 50 },
  { expected: true, label: 'exactly on the stop line', travelled: 100 },
  { expected: false, label: 'just past the stop line', travelled: 101 },
  { expected: false, label: 'well past the stop line', travelled: 150 },
] as const;

// Cross product of the two providers: every direction x every position.
const cases = directions.flatMap((d) =>
  scenarios.map((s) => {
    const travelSign = Math.sign(d.stopLine - d.turnZone); // +1 or -1
    return {
      angle: d.angle,
      axis: d.axis,
      axisValue: d.turnZone + s.travelled * travelSign,
      expected: s.expected,
      stopLine: d.stopLine,
      title: `${d.name}: ${s.label}`,
      turnZone: d.turnZone,
    };
  })
);

describe('isCarWithinTurnZone', () => {
  it.each(cases)(
    '$title -> $expected',
    ({ angle, axis, axisValue, expected, stopLine, turnZone }) => {
      const car = makeCar(angle, axis, axisValue);

      expect(isCarWithinTurnZone(car, line(stopLine), line(turnZone))).toBe(expected);
    }
  );

  describe('ignores the off-axis coordinate', () => {
    const offAxisValues = [0, -OFF_AXIS_NOISE, OFF_AXIS_NOISE];

    const offAxisCases = directions.flatMap((d) =>
      offAxisValues.map((offAxis) => ({
        angle: d.angle,
        axis: d.axis,
        // midpoint of the zone, so the car is clearly inside
        axisValue: (d.turnZone + d.stopLine) / 2,
        offAxis,
        stopLine: d.stopLine,
        title: `${d.name} with off-axis = ${String(offAxis)}`,
        turnZone: d.turnZone,
      }))
    );

    it.each(offAxisCases)(
      '$title',
      ({ angle, axis, axisValue, offAxis, stopLine, turnZone }) => {
        const car = makeCar(angle, axis, axisValue, offAxis);

        expect(isCarWithinTurnZone(car, line(stopLine), line(turnZone))).toBe(true);
      }
    );
  });

  describe('degenerate zone configurations', () => {
    const degenerateCases = [
      {
        carY: 100,
        expected: true,
        stopLine: 100,
        title: 'zero-length zone, car sitting on it',
        turnZone: 100,
      },
      {
        carY: 99,
        expected: false,
        stopLine: 100,
        title: 'zero-length zone, car before it',
        turnZone: 100,
      },
      {
        carY: 101,
        expected: false,
        stopLine: 100,
        title: 'zero-length zone, car past it',
        turnZone: 100,
      },
      {
        carY: 100,
        expected: false,
        stopLine: 100,
        title: 'stop line behind turn zone, car on the stop line',
        turnZone: 200,
      },
      {
        carY: 150,
        expected: false,
        stopLine: 100,
        title: 'stop line behind turn zone, car between them',
        turnZone: 200,
      },
      {
        carY: 200,
        expected: false,
        stopLine: 100,
        title: 'stop line behind turn zone, car on the turn zone',
        turnZone: 200,
      },
    ] as const;

    // Northbound car, so travel is toward increasing y.
    it.each(degenerateCases)('$title -> $expected', ({ carY, expected, stopLine, turnZone }) => {
      const car = makeCar(ANGLE.north, 'y', carY);

      expect(isCarWithinTurnZone(car, line(stopLine), line(turnZone))).toBe(expected);
    });
  });
});