// Wattle's Great Thanksgiving Escape — the game loop and state machine.
// Screens: title → playing ⇄ paused → caught / escaped → (restart) → playing.
// The loop runs on requestAnimationFrame with a clamped delta so a slow frame
// never teleports the turkey. `?shot=<name>&seed=<n>` stages a deterministic
// screenshot scene instead of playing (see shots.js).
import { VIEW, GROUND_Y, GOAL_M, SCORE_PER_M, SCORE_CORN, SCORE_PIE, FARMER, stageAt } from './config.js';
import { Sound } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import * as render from './render.js';
import { drawHUD } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Letterbox the 1280x720 stage into the window, keeping the aspect ratio.
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - VIEW.width * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - VIEW.height * scale) / 2}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const input = new Input(canvas);
const sound = new Sound();
input.onFirstGesture = () => sound.unlock();

const BEST_KEY = 'wattle-best-score';

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}
function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage may be unavailable (file:// in some browsers); the game plays on.
  }
}

const game = {
  screen: 'title', // title | playing | paused | caught | escaped
  turkey: new Turkey(),
  farmer: new Farmer(),
  world: new World(1),
  best: loadBest(),
  time: 0,
  seed: 1,
  shot: null,
};

function scoreOf() {
  const g = game;
  return Math.floor(g.world.distanceM) * SCORE_PER_M + g.turkey.corn * SCORE_CORN + g.turkey.pies * SCORE_PIE;
}

function resetRun(seed) {
  game.turkey = new Turkey();
  game.farmer = new Farmer();
  game.world = new World(seed);
  game.screen = 'playing';
  game.time = 0;
}

function endRun(escaped) {
  const score = scoreOf();
  if (score > game.best) {
    game.best = score;
    saveBest(score);
  }
  game.screen = escaped ? 'escaped' : 'caught';
  if (escaped) sound.escaped();
  else sound.caught();
  statusEl.textContent = escaped
    ? `Escaped! Wattle reached the Freedom Gate with ${score} points.`
    : `Caught! Farmer Silas netted Wattle at ${Math.floor(game.world.distanceM)} metres.`;
}

function update(dt) {
  const g = game;
  g.time += dt;
  const world = g.world;
  const turkey = g.turkey;
  const farmer = g.farmer;
  const stage = world.stage();

  if (input.pausePressed) {
    g.screen = 'paused';
    return;
  }
  if (input.mutePressed) sound.setMuted(!sound.muted);

  // Hide: only while pressed against a haystack; the world holds still.
  const hay = world.haystackNear(turkey.x);
  const wantHide = input.hideHeld && hay !== null;
  if (wantHide && !turkey.hidden) sound.hide();
  turkey.hide(wantHide);

  if (input.jumpPressed) {
    if (turkey.jump()) sound.jump();
    else if (!turkey.onGround) sound.flap();
  }
  turkey.duck(input.duckHeld);
  if (input.dashPressed && turkey.dash()) {
    sound.dash();
    farmer.loseGround(FARMER.dashGain);
    farmer.daze(0.5); // the burst of feathers throws Silas off his stride
  }

  // The world scrolls at the stage speed (times the dash multiplier), or
  // stands still while Wattle hides in the hay.
  const speed = turkey.hidden ? 0 : stage.speed * turkey.speedMult;
  turkey.step(dt, speed);
  if (turkey.justLanded) sound.land();
  world.step(dt, speed);
  // Suspicion grows only while Silas is close enough to see Wattle clearly.
  farmer.step(dt, stage, turkey.hidden, farmer.gap < 150 && !turkey.hidden);

  // Hazards and pickups.
  for (const event of world.collisions(turkey)) {
    if (event.type === 'hit') {
      if (turkey.hurt()) {
        sound.hit();
        farmer.gainGround(FARMER.hitLoss);
        if (turkey.hearts <= 0) {
          endRun(false);
          return;
        }
      }
    } else if (event.type === 'pickup') {
      turkey.collect(event.kind);
      farmer.loseGround(FARMER.pickupGain);
      if (event.kind === 'corn') sound.corn();
      else if (event.kind === 'pie') sound.pie();
      else sound.feather();
    }
  }

  // The farmer catches Wattle, or Wattle reaches the Freedom Gate.
  if (farmer.caught) {
    endRun(false);
    return;
  }
  if (world.gateReached || world.distanceM >= GOAL_M) {
    endRun(true);
    return;
  }
}

function renderFrame() {
  const g = game;
  const world = g.world;
  const stage = world.stage();
  const time = g.time;

  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  render.drawBackground(ctx, stage, world.scrollPx, time);
  render.drawGround(ctx, stage, world.scrollPx);
  for (const h of world.haystacks) render.drawHaystack(ctx, h.x);
  if (world.gateSpawned) render.drawGate(ctx, world.gateX, time);
  for (const p of world.pickups) render.drawPickup(ctx, p.kind, p.x, p.y, time);
  for (const o of world.obstacles) render.drawObstacle(ctx, o.kind, o.x, o.swingPhase + time * 2.2, time);
  render.drawLeaves(ctx, world.leaves);
  render.drawFarmer(ctx, g.farmer, time);
  render.drawTurkey(ctx, g.turkey, time);

  const state = {
    score: scoreOf(),
    distanceM: world.distanceM,
    turkey: g.turkey,
    farmer: g.farmer,
    stage,
    suspicion: g.farmer.suspicion,
    best: g.best,
    nearHaystack: world.haystackNear(g.turkey.x) !== null,
  };
  if (g.screen === 'playing' || g.screen === 'paused') drawHUD(ctx, state);

  if (g.screen === 'title') render.drawTitle(ctx, g.best, time);
  else if (g.screen === 'caught') render.drawCaught(ctx, scoreOf(), world.distanceM, g.best, time);
  else if (g.screen === 'escaped') render.drawEscaped(ctx, scoreOf(), world.distanceM, g.best, time);
  else if (g.screen === 'paused') render.drawPaused(ctx);
}

function frame(now) {
  const dt = Math.min(1 / 30, (now - (frame.last ?? now)) / 1000 || 0);
  frame.last = now;
  // R restarts a run from any screen except the title, so a bad run never
  // traps the player.
  if (game.screen !== 'title' && input.restartPressed) {
    resetRun(game.seed);
  } else if (game.screen === 'playing') update(dt);
  else if (game.screen === 'title' && input.confirmPressed) {
    sound.unlock();
    sound.gobble();
    resetRun(game.seed);
    statusEl.textContent = 'Wattle is running! Jump the fences, duck the knives, reach the gate.';
  } else if (game.screen === 'paused' && input.pausePressed) {
    game.screen = 'playing';
  }
  if (input.mutePressed && game.screen !== 'playing') sound.setMuted(!sound.muted);
  game.time += game.screen === 'playing' ? 0 : dt; // keep the title art alive
  renderFrame();
  input.endFrame();
  requestAnimationFrame(frame);
}

// Screenshot mode: stage one fixed scene, draw it once, and stop. The frame
// is fully determined by the shot name, so the same URL always gives the
// same pixels. `window.__shotReady` tells the screenshot driver it can fire.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed') || 1);
game.seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 1;
if (shotName) {
  game.shot = shotName;
  game.time = 2.5; // a fixed moment, so leaves and lamps never drift
  stageShot(shotName, game);
  renderFrame();
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

// A handle for automated playtests (and for curious players in the console).
window.__game = game;
window.__scoreOf = scoreOf;
