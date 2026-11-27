// A tiny seeded random number generator (mulberry32), so a run started from a
// seed always spawns the same world. The game uses it for obstacle and pickup
// placement; screenshots use fixed scenes instead, so they never depend on it.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an element from `list` using `rand`.
export function pick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

// Integer in [min, max] using `rand`.
export function intBetween(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}

// True with probability `p` (0 to 1) using `rand`.
export function chance(rand, p) {
  return rand() < p;
}
