// The world Wattle runs through: three stages from the farmyard to the
// kitchen, the hazards in each, the pickups, the haystacks to hide in, and
// the Freedom Gate at 1,800m. Obstacles scroll left past a turkey fixed on
// screen; distance is measured in metres. Spawning is distance-driven with a
// seeded random source, so a run from one seed always plays the same.
//
// The two rules the player learns: JUMP the fence, hay bale, crate, table and
// oven; DUCK under the swinging knife and the clothesline.
import { GOAL_M, PX_PER_M, GROUND_Y, stageAt, FARMER } from './config.js';
import { mulberry32, pick, intBetween, chance } from './random.js';

// Obstacle shapes: width/height in px, and how the player beats them.
export const OBSTACLE_DEFS = {
  fence: { w: 46, h: 62, beat: 'jump', label: 'FENCE' },
  haybale: { w: 72, h: 56, beat: 'jump', label: 'HAY BALE' },
  crate: { w: 58, h: 62, beat: 'jump', label: 'CRATE' },
  table: { w: 96, h: 64, beat: 'jump', label: 'TABLE' },
  oven: { w: 112, h: 122, beat: 'jump', label: 'OVEN' },
  knife: { w: 26, h: 96, beat: 'duck', label: 'KNIFE', swing: true },
  line: { w: 90, h: 96, beat: 'duck', label: 'CLOTHESLINE' },
};

const PATTERNS = {
  farmyard: [
    ['fence'],
    ['haybale'],
    ['fence', 'corn'],
    ['line'],
    ['haystack', 'corn'],
    ['fence', 'fence'],
    ['cornArc'],
    ['feather'],
    ['haybale', 'corn'],
    ['line', 'corn'],
  ],
  barn: [
    ['crate'],
    ['knife'],
    ['fence'],
    ['line'],
    ['haystack', 'corn'],
    ['oven'],
    ['crate', 'corn'],
    ['knife', 'corn'],
    ['cornArc'],
    ['feather'],
  ],
  kitchen: [
    ['oven'],
    ['knife'],
    ['table'],
    ['line'],
    ['oven', 'corn'],
    ['knife', 'pie'],
    ['table', 'corn'],
    ['pie'],
    ['cornArc'],
    ['feather'],
  ],
};

export class World {
  constructor(seed = 1) {
    this.reset(seed);
  }

  reset(seed = 1) {
    this.rand = mulberry32(seed);
    this.distanceM = 0;
    this.scrollPx = 0;
    this.obstacles = []; // {kind, x, passed, swingPhase}
    this.pickups = []; // {kind, x, y, taken}
    this.haystacks = []; // {x} — hide spots (not hazards)
    this.nextSpawnM = 30; // first pattern arrives 30m in
    this.gateSpawned = false;
    this.gateX = Infinity; // screen x of the Freedom Gate once it appears
    this.gateReached = false;
    this.leaves = []; // ambient autumn leaves drifting down
    for (let i = 0; i < 14; i += 1) {
      this.leaves.push({
        x: this.rand() * 1280,
        y: this.rand() * 500,
        s: 4 + this.rand() * 6,
        vy: 18 + this.rand() * 26,
        sway: this.rand() * 6.28,
      });
    }
  }

  stage() {
    return stageAt(this.distanceM);
  }

  // Spawn one pattern just off the right edge.
  spawnPattern() {
    const stage = this.stage();
    const pattern = pick(this.rand, PATTERNS[stage.id]);
    let x = 1280 + 80;
    for (const token of pattern) {
      if (token === 'corn') {
        this.pickups.push({ kind: 'corn', x: x + 30, y: GROUND_Y - 96, taken: false });
      } else if (token === 'pie') {
        this.pickups.push({ kind: 'pie', x: x + 30, y: GROUND_Y - 150, taken: false });
      } else if (token === 'feather') {
        this.pickups.push({ kind: 'feather', x: x + 30, y: GROUND_Y - 110, taken: false });
      } else if (token === 'cornArc') {
        for (let i = 0; i < 3; i += 1) {
          this.pickups.push({ kind: 'corn', x: x + i * 52, y: GROUND_Y - 90 - Math.sin((i / 2) * Math.PI) * 70, taken: false });
        }
      } else if (token === 'haystack') {
        this.haystacks.push({ x });
        this.pickups.push({ kind: 'corn', x: x + 90, y: GROUND_Y - 96, taken: false });
      } else {
        // A hazard. The knife and oven are stage-gated by chance.
        if (token === 'knife' && !chance(this.rand, stage.knifeChance + 0.45)) continue;
        if (token === 'oven' && !chance(this.rand, stage.ovenChance + 0.45)) {
          this.obstacles.push({ kind: 'fence', x, passed: false, swingPhase: this.rand() * 6.28 });
          x += 140;
          continue;
        }
        this.obstacles.push({ kind: token, x, passed: false, swingPhase: this.rand() * 6.28 });
        x += OBSTACLE_DEFS[token].w + intBetween(this.rand, 60, 130);
        continue;
      }
      x += 120;
    }
  }

  // Move the world. `speed` is the scroll px/s; returns nothing — main.js
  // reads distance and asks for collisions separately.
  step(dt, speed) {
    const dx = speed * dt;
    this.scrollPx += dx;
    this.distanceM += dx / PX_PER_M;
    for (const o of this.obstacles) o.x -= dx;
    for (const p of this.pickups) p.x -= dx;
    for (const h of this.haystacks) h.x -= dx;
    if (this.gateSpawned) this.gateX -= dx;
    this.obstacles = this.obstacles.filter((o) => o.x > -220);
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > -80);
    this.haystacks = this.haystacks.filter((h) => h.x > -260);

    // Spawn the next pattern when the distance passes the marker.
    while (this.distanceM >= this.nextSpawnM) {
      this.spawnPattern();
      this.nextSpawnM += this.stage().spawnEveryM;
    }

    // The Freedom Gate rolls in during the last 50 metres.
    if (!this.gateSpawned && this.distanceM >= GOAL_M - 50) {
      this.gateSpawned = true;
      this.gateX = 1280 + 160;
    }
    if (this.gateSpawned && this.gateX <= 280 + 40) this.gateReached = true;

    // Ambient leaves drift and wrap.
    for (const leaf of this.leaves) {
      leaf.y += leaf.vy * dt;
      leaf.sway += dt * 1.5;
      leaf.x += Math.sin(leaf.sway) * 14 * dt;
      if (leaf.y > 720) {
        leaf.y = -12;
        leaf.x = this.rand() * 1280;
      }
    }
  }

  // The hitbox of an obstacle (smaller than its drawing, on purpose).
  obstacleBox(o) {
    const def = OBSTACLE_DEFS[o.kind];
    if (o.kind === 'knife') {
      // The swinging blade: its lowest point is chest height, so a duck clears it.
      const swing = Math.sin(o.swingPhase) * 0.55;
      const bladeY = GROUND_Y - 58 + swing * 26;
      return { x: o.x + 4, y: bladeY - 14, w: 18, h: 30 };
    }
    if (o.kind === 'line') {
      // The sheet hangs to 45px above the ground: a standing turkey runs
      // into it, but a ducking turkey passes clean under it.
      return { x: o.x + 5, y: GROUND_Y - 96 + 6, w: def.w - 10, h: 45 };
    }
    return { x: o.x + 5, y: GROUND_Y - def.h + 6, w: def.w - 10, h: def.h - 6 };
  }

  // Is the turkey near a haystack (close enough to hide in it)?
  haystackNear(turkeyX) {
    for (const h of this.haystacks) {
      if (Math.abs(h.x + 60 - turkeyX) < 110) return h;
    }
    return null;
  }

  // Check the turkey against every hazard and pickup. Returns an array of
  // events: {type:'hit', obstacle} or {type:'pickup', kind}.
  collisions(turkey) {
    const events = [];
    const tb = turkey.hitbox();
    for (const o of this.obstacles) {
      if (o.passed) continue;
      const b = this.obstacleBox(o);
      if (b.x + b.w < tb.x) {
        o.passed = true; // cleared it: no score, just relief
        continue;
      }
      // A hidden, invulnerable or dashing turkey cannot be hit.
      if (turkey.hidden || turkey.invulnerable || turkey.isDashing) continue;
      const overlap = tb.x < b.x + b.w && tb.x + tb.w > b.x && tb.y < b.y + b.h && tb.y + tb.h > b.y;
      if (overlap) {
        o.passed = true;
        events.push({ type: 'hit', obstacle: o.kind });
      }
    }
    for (const p of this.pickups) {
      if (p.taken) continue;
      const overlap = tb.x < p.x + 26 && tb.x + tb.w > p.x - 6 && tb.y < p.y + 26 && tb.y + tb.h > p.y - 6;
      if (overlap) {
        p.taken = true;
        events.push({ type: 'pickup', kind: p.kind });
      }
    }
    return events;
  }
}
