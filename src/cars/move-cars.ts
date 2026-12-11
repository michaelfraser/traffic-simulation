import type { MapConfig } from "../config";
import type { Car, State } from "../state";

import { calculateSpeedAtTrafficLight } from "../intersection/calculate-speed-at-traffic-light";
import { applyFollowingCarConstraint } from "./apply-following-car-constraint";
import { checkToStartTurning } from "./check-to-start-turning";
import { moveCarPosition } from "./move-car-position";

export function moveCars(state: State, mapConfig: MapConfig): void {
  state.cars.forEach((car) => {
    moveCar(state, mapConfig, car);
  });
}

function moveCar(state: State, mapConfig: MapConfig, car: Car): void {
  // TODO improve the hack for initial speed updating.
  if (car.speed < 1) {
    car.speed = 2;
  }

  checkToStartTurning(state, mapConfig, car);

  const lightSpeed = calculateSpeedAtTrafficLight(state, mapConfig, car);

  const followSpeed = applyFollowingCarConstraint(state.cars, car);

  const speed = Math.min(lightSpeed, followSpeed);

  car.speed = speed > 0 ? (speed < 0.5 ? 0.5 : speed) : 0;

  moveCarPosition(state, car);
}
