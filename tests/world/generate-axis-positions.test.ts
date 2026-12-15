import { describe, expect, it } from "vitest";

import { generateAxisPositions } from "../../src/world/generate-axis-positions";
import { mockMapConfig, mockState } from "../cars/mocks";

const sut = (avenueIndex: number, streetIndex: number) =>
  generateAxisPositions(mockState, mockMapConfig, avenueIndex, streetIndex);


const testCases = [
  {
    expected: {
      stopline: {
        0: { position: 80 },
        90: { position: 90 },
        180: { position: 120 },
        270: { position: 110 },
      },
      turnzone: {
        0: { position: 66 },
        90: { position: 66 },
        180: { position: 160 },
        270: { position: 160 },
      },
    },
    index: { avenue: 0, street: 0 },
  },
  {
    expected: {
      stopline: {
        0: { position: 280 },
        90: { position: 290 },
        180: { position: 320 },
        270: { position: 310 },
      },
      turnzone: {
        0: { position: 260 },
        90: { position: 260 },
        180: { position: 324 },
        270: { position: 324 },
      },
    },
    index: { avenue: 2, street: 2 },
  },
  {
    expected: {
      stopline: {
        0: { position: 80 },
        90: { position: 290 },
        180: { position: 120 },
        270: { position: 310 },
      },
      turnzone: {
        0: { position: 66 },
        90: { position: 260 },
        180: { position: 160 },
        270: { position: 324 },
      },
    },
    index: { avenue: 0, street: 2 },
  },
  {
    expected: {
      stopline: {
        0: { position: 280 },
        90: { position: 90 },
        180: { position: 320 },
        270: { position: 110 },
      },
      turnzone: {
        0: { position: 260 },
        90: { position: 66 },
        180: { position: 324 },
        270: { position: 160 },
      },
    },
    index: { avenue: 2, street: 0 },
  },
{
    expected: {
      stopline: {
        0: { position: 180 },
        90: { position: 190 },
        180: { position: 220 },
        270: { position: 210 },
      },
      turnzone: {
        0: { position: 126 },
        90: { position: 126 },
        180: { position: 284 },
        270: { position: 284 },
      },
    },
    index: { avenue: 1, street: 1 },
  },  
];

describe("generateAxisPositions", () => {
  it.each(testCases)(
    "avenueIndex: $index.avenue, streetIndex: $index.street",
    ({ expected, index }) => {
      expect(sut(index.avenue, index.street)).toEqual(expected);
    }
  );
});
