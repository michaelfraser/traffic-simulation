import { describe, expect, it } from "vitest";

import { createIntersections } from "../../src/world/world";
import { mockIntersections, mockMapConfig, mockState } from "../cars/mocks";
import { mockRandomAlways } from "../utils";

const sut = () => {
  createIntersections(mockState, mockMapConfig);
  return mockState.intersections;
};

describe("createIntersections", () => {
  it("should return an array of intersections", () => {
    mockRandomAlways(0.4)

    expect(sut()).toEqual(mockIntersections);
  });
});
