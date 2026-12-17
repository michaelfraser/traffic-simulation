import type { Car, State } from "../state";

import { isAvenueTrafficLightGreen } from "../utils/utils";

export interface UpcomingTrafficLight {
  avenueIndex: number;
  isAvenueGreen: boolean;
  streetIndex: number;
}

// TODO: Review if we really need to return the object
export function getUpcomingTrafficLightInfo(state: State, car: Car): UpcomingTrafficLight {
  const isAvenueGreen = isAvenueTrafficLightGreen(state, car.avenueIndex, car.streetIndex,);

  return {
    avenueIndex: car.avenueIndex,
    isAvenueGreen: isAvenueGreen,
    streetIndex: car.streetIndex,
  };
}
