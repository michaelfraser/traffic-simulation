import { describe, expect, it, vi } from "vitest";

import { createIntersections } from "../../src/world/world";
import { mockIntersections, mockMapConfig, mockState } from "../cars/mocks";

const sut = () => {
  createIntersections(mockState, mockMapConfig);
  // console.log(JSON.stringify(mockState.intersections));
  return mockState.intersections;
};

describe("createIntersections", () => {
  it("should return an array of intersections", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.4);

    expect(sut()).toEqual(mockIntersections);
  });
});
