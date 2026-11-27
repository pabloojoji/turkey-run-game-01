// The screenshot scenes behind ?shot=title|farm|kitchen|win. Each one builds a
// fixed game state by hand — exact positions, no random numbers — so the same
// URL always renders the same frame. The scenes are real states of the game:
// the title screen, a farmyard run with the farmer closing in, a kitchen run
// under the swinging knife, and the ESCAPED end screen at the Freedom Gate.
import { GROUND_Y, TURKEY_X } from './config.js';

function clearWorld(game) {
  const w = game.world;
  w.obstacles = [];
  w.pickups = [];
  w.haystacks = [];
  w.leaves = [];
  // A few leaves, placed by hand so the sky is never empty.
  for (let i = 0; i < 8; i += 1) {
    w.leaves.push({ x: 120 + i * 150, y: 90 + (i % 3) * 130, s: 5 + (i % 3) * 2, vy: 22, sway: i * 1.1 });
  }
}

export function stageShot(name, game) {
  game.world.reset(1);
  game.turkey.reset();
  game.farmer.reset();
  clearWorld(game);

  if (name === 'farm') {
    // Farmyard, 320 m in: Wattle mid-jump over a fence, Silas close behind,
    // a brick oven and a swinging knife ahead, corn to grab. Full HUD.
    game.screen = 'playing';
    game.world.distanceM = 320;
    game.world.scrollPx = 320 * 22;
    game.turkey.y = GROUND_Y - 70 - 135;
    game.turkey.vy = 0;
    game.turkey.onGround = false;
    game.turkey.hearts = 3;
    game.turkey.feathers = 2;
    game.turkey.corn = 5;
    game.turkey.pies = 1;
    game.farmer.gap = 95;
    game.farmer.suspicion = 78;
    game.world.obstacles = [
      { kind: 'fence', x: 272, passed: false, swingPhase: 0 },
      { kind: 'oven', x: 700, passed: false, swingPhase: 0 },
      { kind: 'knife', x: 980, passed: false, swingPhase: 0.6 },
    ];
    game.world.pickups = [
      { kind: 'corn', x: 520, y: GROUND_Y - 96, taken: false },
      { kind: 'corn', x: 560, y: GROUND_Y - 96, taken: false },
      { kind: 'feather', x: 1140, y: GROUND_Y - 110, taken: false },
    ];
    game.world.haystacks = [{ x: 120 }];
    game.best = 1250;
    return;
  }

  if (name === 'kitchen') {
    // Kitchen, 1,450 m in: Wattle sliding under the swinging knife, the oven
    // glowing ahead, a pie to grab, one heart already lost to the chase.
    game.screen = 'playing';
    game.world.distanceM = 1450;
    game.world.scrollPx = 1450 * 22;
    game.turkey.ducking = true;
    game.turkey.y = GROUND_Y - 40;
    game.turkey.onGround = true;
    game.turkey.hearts = 2;
    game.turkey.feathers = 1;
    game.turkey.corn = 8;
    game.turkey.pies = 2;
    game.farmer.gap = 180;
    game.farmer.suspicion = 55;
    game.world.obstacles = [
      { kind: 'knife', x: 330, passed: false, swingPhase: 0.4 },
      { kind: 'oven', x: 700, passed: false, swingPhase: 0 },
      { kind: 'table', x: 940, passed: false, swingPhase: 0 },
    ];
    game.world.pickups = [
      { kind: 'pie', x: 900, y: GROUND_Y - 150, taken: false },
      { kind: 'corn', x: 580, y: GROUND_Y - 96, taken: false },
    ];
    game.world.haystacks = [{ x: 1180 }];
    game.best = 15200;
    return;
  }

  if (name === 'win') {
    // ESCAPED: Wattle slipped the Freedom Gate at 1,800 m, Silas far behind.
    // Pose Wattle beside the gate, past it, so the win reads at a glance.
    game.screen = 'escaped';
    game.world.distanceM = 1800;
    game.world.scrollPx = 1800 * 22;
    game.turkey.x = 1150;
    game.turkey.runPhase = 1.2;
    game.turkey.hearts = 3;
    game.turkey.feathers = 2;
    game.turkey.corn = 40;
    game.turkey.pies = 10;
    game.farmer.gap = 260; // Silas far behind, standing defeated at the left edge
    game.farmer.suspicion = 15;
    game.world.gateSpawned = true;
    game.world.gateX = 1000;
    game.best = 21000;
    return;
  }

  // Default: the title screen over the bright farmyard, best score showing.
  // Pose the two stars where the panel does not cover them: Silas on the
  // left by the barn, Wattle on the right, mid-stride toward the gate.
  game.screen = 'title';
  game.world.distanceM = 0;
  game.world.scrollPx = 0;
  game.turkey.x = 1150;
  game.turkey.runPhase = 1.2;
  game.farmer.gap = 130; // farmer.x = 280 - 130 = 150, by the barn
  game.farmer.runPhase = 0.6;
  game.best = 1250;
}
