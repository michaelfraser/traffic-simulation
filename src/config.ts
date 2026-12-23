export interface MapConfig {
  avenueSpacing: number;
  avenueWidth: number;
  bounds: { maxX: number; maxY: number; minX: number; minY: number; };
  cols: number;
  halfAve: number;
  halfSt: number;
  padding: number;
  rows: number;
  streetSpacing: number;
  streetWidth: number;
  worldHeight: number;
  worldWidth: number;
}

export const mapConfig: MapConfig = {
  avenueSpacing: 160,
  avenueWidth: 44,
  bounds: { maxX: -1, maxY: -1, minX: 0, minY: 0 },
  cols: 6,
  halfAve: 22,
  halfSt: 11,
  padding: 60,
  rows: 6,
  streetSpacing: 160,
  streetWidth: 22,
  worldHeight: -1,
  worldWidth: -1,
};

export const COLOURS = {
  asphalt: "#111215",
  background: "#1c1d21",
  dashLines: "rgba(255, 255, 255, 0.25)",
  headlights: "#fef08a",
  laneLines: "rgba(255, 255, 255, 0.25)",
  lightGreen: "#22c55e",
  lightGreenInactive: "#064e3b",
  lightHousing: "#090a0f",
  lightRed: "#ef4444",
  lightRedInactive: "#451a03",
  lightYellow: "#eab308",
  taillights: "#ef4444",
  text: "#9ca3af",
  whiteLines: "rgba(255, 255, 255, 0.8)",
};

export const LANE_WIDTH = 11;
export const LANE_HALF_WIDTH = LANE_WIDTH / 2;
