export class HeadingNotFoundError extends Error {
  constructor(heading: number) {
    super(`Heading [${String(heading)}] does not exist`);
    this.name = "HeadingNotFoundError";
  }
}

export class IntersectionNotFoundError extends Error {
  constructor(rIndex: number, cIndex: number) {
    super(`Intersection [${String(rIndex)}][${String(cIndex)}] does not exist`);
    this.name = "IntersectionNotFoundError";
  }
}
