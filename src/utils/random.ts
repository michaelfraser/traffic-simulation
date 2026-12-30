export type RandomSource = () => number;

export function createSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function random() {
  return generator();
}

export function seedRandom(seed: number) {
  generator = createSeededRandom(seed);
}

export function setRandomSource(source: RandomSource) {
  generator = source;
}

let generator = createSeededRandom(Date.now());
