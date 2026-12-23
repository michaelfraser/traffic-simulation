import type { Car, MapState, State } from "../state";

import { CAR_SPECS } from "../cars/spawn";
import { COLOURS } from "../config";
import { assertTurningDirection, getSign } from "../utils/utils";

export function renderCars(state: State, mapState: MapState): void {
  const ctx = mapState.ctx;
  const cars = state.cars;

  // Convert physical screen dimensions into world coordinates based on zoom scale
  const worldViewportWidth = mapState.canvas.width / mapState.scale;
  const worldViewportHeight = mapState.canvas.height / mapState.scale;

  const viewMinX = -mapState.panX;
  const viewMaxX = -mapState.panX + worldViewportWidth;
  const viewMinY = -mapState.panY;
  const viewMaxY = -mapState.panY + worldViewportHeight;

  /** Add a buffer (in world units) so cars don't pop in abruptly at the screen edge */
  const buffer = 100;
  const base = ctx.getTransform();
  const showLights = Math.hypot(base.a, base.b) >= 1; // at least 1px per light

  const halfL = CAR_SPECS.length / 2;
  const halfW = CAR_SPECS.width / 2;

  for (const car of cars) {
    // Skip rendering cars that are completely outside the current camera view
    if (
      car.x < viewMinX - buffer ||
      car.x > viewMaxX + buffer ||
      car.y < viewMinY - buffer ||
      car.y > viewMaxY + buffer
    ) {
      continue;
    }

    ctx.setTransform(base);
    ctx.translate(car.x, car.y);
    ctx.rotate((getRenderAngle(car) * Math.PI) / 180);


    // Vehicle Body
    ctx.fillStyle = car.colour;
    ctx.beginPath();
    ctx.roundRect(-halfL, -halfW, car.length, car.width, 1.5);
    ctx.fill();

    if (showLights) {
      // Headlights
      ctx.fillStyle = COLOURS.headlights;
      ctx.fillRect(halfL - 1, -halfW + 0.5, 1, 1);
      ctx.fillRect(halfL - 1, halfW - 1.5, 1, 1);

      // Taillights
      ctx.fillStyle = COLOURS.taillights;
      ctx.fillRect(-halfL, -halfW + 0.5, 1, 1);
      ctx.fillRect(-halfL, halfW - 1.5, 1, 1);
    }
  }
  ctx.setTransform(base);
}

function getRenderAngle(car: Car): number {
  const t = car.turning;

  if (t.isDecisionMade && t.isTurning && assertTurningDirection(t.direction)) {
    const sign = getSign(t.direction);

    // turnProgressAngle is in radians, car.angle is in degrees
    return car.angle + (sign * (t.turnProgressAngle * 180)) / Math.PI;
  }

  return car.angle;
}
