import type { MapConfig } from "../config";
import type { Car, State } from "../state";

import { calculateSpeedAtIntersection } from "../intersection/calculate-speed-at-intersection";
import { random } from "../utils/random";
import { isRandomChoice } from "../utils/utils";
import { carAheadConstraint } from "./car-ahead-constraint";
import { checkToStartTurning } from "./check-to-start-turning";
import { moveCarPosition } from "./move-car-position";

const ONE_PERCENT_INCREASE = 1.01;

export function moveCars(state: State, mapConfig: MapConfig): void {
  state.cars.forEach((car) => {
    moveCar(state, mapConfig, car);
  });
}

/** 
 * A function to increase the speed of slow or stoppped cars.
 * Also give cars different speeds to vary the traffic flow rates.
 */
function adjustSpeed(car: Car): number {
  if (car.speed < 1) {
    return 1 + random() * 1.5;
  }
  const canIncreaseSpeed = isRandomChoice();
  return canIncreaseSpeed ? Math.min(2, car.speed * ONE_PERCENT_INCREASE) : car.speed;
}

function moveCar(state: State, mapConfig: MapConfig, car: Car): void {

  car.speed = adjustSpeed(car);

  checkToStartTurning(state, mapConfig, car);

  const lightSpeed = calculateSpeedAtIntersection(state, car);

  const followSpeed = carAheadConstraint(state, car);

  const speed = Math.min(lightSpeed, followSpeed);

  car.speed = speed > 0 ? (speed < 0.5 ? 0.5 : speed) : 0;

  moveCarPosition(state, car);
}
