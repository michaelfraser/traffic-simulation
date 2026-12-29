import type { Axis } from "./car.types";

export interface ChangeLaneRecord {
  axis: Axis;
  carId: number;
  endTick?: number;
  fromLaneIndex: number;
  startCoord: number;
  startTick: number;
  status: "active" | "cancelled" | "completed";
  targetCoord: number;
  targetLaneIndex: number;
}

export class ChangeLaneTracker {
  private activeMap = new Map<number, ChangeLaneRecord>();
  private maxHistorySize: number;
  private records: ChangeLaneRecord[] = [];

  constructor(maxHistorySize = 10000) {
    this.maxHistorySize = maxHistorySize;
  }

  public clear(): void {
    this.records = [];
    this.activeMap.clear();
  }

  public getActiveChanges(): Map<number, ChangeLaneRecord> {
    return this.activeMap;
  }

  public getHistory(): readonly ChangeLaneRecord[] {
    return this.records;
  }

  public trackComplete(carId: number, tick: number): void {
    const record = this.activeMap.get(carId);
    if (record) {
      record.endTick = tick;
      record.status = "completed";
      this.activeMap.delete(carId);
    }
  }

  public trackStart(changeLaneRecord: ChangeLaneRecord): void {
    this.activeMap.set(changeLaneRecord.carId, changeLaneRecord);
    this.records.push(changeLaneRecord);

    // Keep history bounded to avoid memory growth over long simulation runs
    if (this.records.length > this.maxHistorySize) {
      this.records.shift();
    }
  }
}