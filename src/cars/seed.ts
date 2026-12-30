import type { Car, State } from "../state";

import { LANE_HALF_WIDTH, mapConfig } from "../config";
import { createInitialTurning, TurningDirection } from "../state";
import { getIntersection } from "../utils/utils";
import { getCarLane } from "./lane-centre-position";
import { ANGLE } from "./spawn";

export function getSeedCars(state: State): Car[] {
  const cars = [];
  const LEFT = TurningDirection.LEFT;
  const RIGHT = TurningDirection.RIGHT;
  const DEFAULT = TurningDirection.DEFAULT;

  const car: Car = {
    angle: ANGLE.east,
    avenueIndex: 0,
    colour: "#ef4444",
    destination: { avenueIndex: 5, streetIndex: 5 },
    id: state.nextCarId++,
    laneIndex: -1,
    length: 8,
    speed: 2,
    streetIndex: 1,
    turning: createInitialTurning(),
    width: 4,
    x: 20,
    y: 220 + LANE_HALF_WIDTH,
  };

  const streetEastCar = { ...car };

  const avenueNorthCar = {
    ...car,
    angle: ANGLE.north,
    avenueIndex: 1,
    streetIndex: 0,
    x: 224,
    y: 30,
  };

  const avenueSouthCar = { ...avenueNorthCar, angle: ANGLE.south, x: 204, y: 900 };
  const streetWestCar = {
    ...car,
    angle: ANGLE.west,
    avenueIndex: 5,
    streetIndex: 0,
    x: 920,
    y: getIntersection(state, 5, 0).y + LANE_HALF_WIDTH,
  };

  cars.push(createCar(state, { ...streetEastCar, speed: 1.1, x: 60 }, undefined));
  cars.push(createCar(state, { ...streetEastCar, speed: 1.1, x: 50 }, undefined));
  cars.push(createCar(state, { ...streetEastCar, x: 40 }, undefined));
  cars.push(createCar(state, { ...streetEastCar, x: 30 }, undefined));
  cars.push(createCar(state, { ...streetEastCar, x: 20 }, undefined));
  cars.push(createCar(state, { ...streetEastCar, x: 10 }, DEFAULT));
  cars.push(createCar(state, { ...streetEastCar, x: 0 }, LEFT));

  cars.push(createCar(state, { ...streetWestCar }, RIGHT));
  cars.push(createCar(state, { ...streetWestCar, x: 910 }, RIGHT));

  cars.push(createCar(state, { ...avenueNorthCar }, undefined));
  cars.push(createCar(state, { ...avenueNorthCar, streetIndex: 1, x: 234, y: 100 }, RIGHT));

  cars.push(createCar(state, { ...avenueSouthCar, streetIndex: 4 }, RIGHT));
  cars.push(createCar(state, { ...avenueSouthCar, streetIndex: 3, x: 215 }, RIGHT));

  return cars;
}

function createCar(
  state: State,
  car: Car,
  turnDirection: TurningDirection | undefined
) {
  let turning = { ...car.turning, isDecisionMade: true };
  const turningLeft = { ...turning, direction: TurningDirection.LEFT };
  const turningRight = { ...turning, direction: TurningDirection.RIGHT };

  if (turnDirection === TurningDirection.LEFT) {
    turning = { ...turningLeft };
  } else if (turnDirection === TurningDirection.RIGHT) {
    turning = { ...turningRight };
  } else {
    turning = { ...car.turning, isDecisionMade: false };
  }

  const laneIndex = getCarLane(
    mapConfig,
    car,
    getIntersection(state, car.avenueIndex, car.streetIndex)
  );

  return {
    ...car,
    id: state.nextCarId++,
    laneIndex: laneIndex,
    turning: { ...turning },
  };
}
