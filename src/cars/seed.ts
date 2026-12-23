import type { Car } from "../state";

import { mapConfig } from "../config";
import { state } from "../state";
import { createInitialTurning, TurningDirection } from "../state";
import { getIntersection } from "../utils/utils";
import { getCarLane } from "./car-lane";
import { ANGLE } from "./spawn";

let id = 0;

export function getSeedCars(): Car[] {
  const cars = [];
  const LEFT = TurningDirection.LEFT;
  const RIGHT = TurningDirection.RIGHT;

  const car: Car = {
    angle: ANGLE.east,
    avenueIndex: 0,
    colour: "#ef4444",
    destination: { avenueIndex: 5, streetIndex: 5 },
    id,
    laneIndex: -1,
    length: 8,
    speed: 2,
    streetIndex: 1,
    turning: createInitialTurning(),
    width: 4,
    x: 20,
    y: 205 + mapConfig.halfSt / 2,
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
    y: 66,
  };

  cars.push(createCar({ ...streetEastCar }, LEFT));
  cars.push(createCar({ ...streetEastCar, speed: 5, x: 10 }, LEFT));
  cars.push(createCar({ ...streetEastCar, x: 0 }, RIGHT));

  cars.push(createCar({ ...streetWestCar }, RIGHT));
  cars.push(createCar({ ...streetWestCar, y: 56 }, RIGHT));

  cars.push(createCar({ ...avenueNorthCar }, undefined));
  cars.push(createCar({ ...avenueNorthCar, streetIndex: 1, x: 234, y: 100 }, RIGHT));

  cars.push(createCar({ ...avenueSouthCar, streetIndex: 4 }, RIGHT));
  cars.push(createCar({ ...avenueSouthCar, streetIndex: 3, x: 215 }, RIGHT));
  
  return cars;
}

function createCar(car: Car, turnDirection: TurningDirection | undefined) {
  let turning = { ...car.turning, isDecisionMade: true };
  const turningLeft = { ...turning, direction: TurningDirection.LEFT };
  const turningRight = { ...turning, direction: TurningDirection.RIGHT };

  id++;

  if (turnDirection === TurningDirection.LEFT) {
    turning = { ...turningLeft };
  } else if (turnDirection === TurningDirection.RIGHT) {
    turning = { ...turningRight };
  } else {
    turning = { ...car.turning, isDecisionMade: false };
  }

  const laneIndex = getCarLane(mapConfig, car, getIntersection(state, car.avenueIndex, car.streetIndex)); 

  return {
    ...car,
    id: id,
    laneIndex: laneIndex,
    turning: { ...turning },
  };
}
