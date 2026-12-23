import type { Car, Intersection } from "../src/state";

import { mockCar } from "./cars/mocks";

let nextId = 0;

export function makeCar(overrides: Partial<Car> ={}): Car {
  return { ...mockCar, id: nextId++, ...overrides };
}

export function setId(id = 1) {
    nextId=id;
};

export function stoppedCar(intersection: Intersection, alongRearGap: number, o: Partial<Car> = {}) {
  return makeCar({
    laneIndex: 1,
    speed: 0,
    x: maxX(intersection) + alongRearGap,
    y: intersection.y - 6,
    ...o,
  });
}

export const minX = (i: Intersection) => i.x - i.width / 2;
export const minY = (i: Intersection) => i.y - i.height / 2;
const maxX = (i: Intersection) => i.x + i.width / 2;
const maxY = (i: Intersection) => i.y + i.height / 2;