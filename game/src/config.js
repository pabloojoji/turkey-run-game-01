// Wattle's Great Thanksgiving Escape — tuning constants.
// One place for every number that shapes how the run feels, so the game can be
// retuned without touching the logic. Distances are in metres, positions in
// pixels on a 1280x720 stage, times in seconds.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600; // y of the ground line the turkey runs on
export const TURKEY_X = 280; // screen x of the turkey (the world scrolls past it)
export const GOAL_M = 1800; // metres to the Freedom Gate
export const PX_PER_M = 22; // scroll pixels per metre of distance

export const GRAVITY = 2600; // px/s^2 pulling the turkey down
export const JUMP_V = -1050; // first flap launch velocity (px/s)
export const FLAP_V = -880; // second flap (double jump) launch velocity
export const MAX_FALL = 1500;

export const HEARTS_MAX = 3;
export const FEATHERS_MAX = 3;
export const DASH_SECONDS = 0.38; // feather-burst dash length
export const DASH_SPEED_MULT = 1.85;
export const HURT_SECONDS = 1.3; // invulnerability after a hit
export const HIDE_GAP_PER_S = 55; // farmer ground regained per second hidden
export const HIDE_SUSPICION_PER_S = 45; // suspicion drained per second hidden

export const SCORE_PER_M = 10;
export const SCORE_CORN = 50;
export const SCORE_PIE = 100;

// Stages, in order, by distance. Each stage sets the scroll speed, how fast
// Farmer Silas closes in, and how dense the hazards are.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    fromM: 0,
    toM: 600,
    speed: 265,
    closeRate: 2.2,
    spawnEveryM: 46,
    knifeChance: 0.22,
    ovenChance: 0.0,
    skyTop: '#7fb6e8',
    skyBottom: '#ffe9b8',
  },
  {
    id: 'barn',
    name: 'BARN',
    fromM: 600,
    toM: 1200,
    speed: 305,
    closeRate: 2.8,
    spawnEveryM: 40,
    knifeChance: 0.34,
    ovenChance: 0.16,
    skyTop: '#f0b45c',
    skyBottom: '#ffedbe',
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    fromM: 1200,
    toM: 1800,
    speed: 345,
    closeRate: 3.0,
    spawnEveryM: 35,
    knifeChance: 0.4,
    ovenChance: 0.3,
    skyTop: '#f6cf7d',
    skyBottom: '#fff6dd',
  },
];

export function stageAt(distanceM) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distanceM >= STAGES[i].fromM) return STAGES[i];
  }
  return STAGES[0];
}

// Farmer Silas chase tuning.
export const FARMER = {
  startGap: 205, // pixels behind the turkey at the start (visible on screen)
  minGap: 30, // touching the turkey: caught
  maxGap: 430,
  hitLoss: 40, // ground lost when the turkey is hit (a stumble, recoverable)
  dashGain: 150, // ground regained by a feather dash
  pickupGain: 16, // ground regained per pickup (collecting keeps Silas back)
};
