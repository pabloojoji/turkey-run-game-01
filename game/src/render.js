// All the drawing for Wattle's Great Thanksgiving Escape. Every sprite is
// drawn in canvas code — no image files — in one warm autumn flat-vector
// style: the turkey, Farmer Silas, the farm, the barn, the kitchen, the oven,
// the knife, the pickups and the Freedom Gate.
import { VIEW, GROUND_Y, GOAL_M } from './config.js';
import { OBSTACLE_DEFS } from './world.js';

// Palette: one warm autumn family, shared by every stage.
const PAL = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6e4520',
  turkeyTail: ['#b5762e', '#d99a3d', '#a35c1e', '#c97e35', '#8a5a2b'],
  beak: '#e8912d',
  wattle: '#d93a2b',
  leg: '#e8912d',
  farmerHat: '#d9b45c',
  farmerShirt: '#b03a2e',
  farmerOveralls: '#3a5a8a',
  farmerSkin: '#e8b88a',
  farmerBoot: '#5c3a1e',
  barnRed: '#a83c2a',
  barnRoof: '#7a2d20',
  wood: '#8a5a2b',
  woodDark: '#6e4520',
  hay: '#e8c25a',
  hayDark: '#c9a13a',
  leaf: ['#d97e2b', '#c94f2b', '#e8b83a', '#a35c1e'],
  ovenMetal: '#3a3a42',
  fire: '#ff7a1a',
  fireBright: '#ffc21a',
  blade: '#d8dce2',
  bladeDark: '#9aa2ad',
  cream: '#fff3d6',
  ink: '#3a2415',
};

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------------------
// Background: sky, sun, clouds, hills, and the stage's own scenery.
// ---------------------------------------------------------------------------
export function drawBackground(ctx, stage, scrollPx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Sun (farmyard) or a hanging lamp glow (indoors): one warm light.
  if (stage.id === 'farmyard') {
    circle(ctx, 1080, 110, 52, '#ffd94d');
    circle(ctx, 1080, 110, 66, 'rgba(255, 217, 77, 0.25)');
  }
  // Clouds drift slowly in the farmyard sky.
  if (stage.id === 'farmyard') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy, s] of [[220, 90, 1], [520, 150, 0.7], [860, 70, 0.85]]) {
      const x = ((cx - scrollPx * 0.08) % 1400 + 1400) % 1400 - 60;
      ellipse(ctx, x, cy, 52 * s, 20 * s, 'rgba(255,255,255,0.85)');
      ellipse(ctx, x + 34 * s, cy + 6 * s, 38 * s, 16 * s, 'rgba(255,255,255,0.85)');
      ellipse(ctx, x - 36 * s, cy + 8 * s, 34 * s, 14 * s, 'rgba(255,255,255,0.85)');
    }
  }

  // Distant hills.
  ctx.fillStyle = stage.id === 'farmyard' ? '#7a9a4e' : stage.id === 'barn' ? '#c98f4e' : '#d9a05a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const y = 520 + Math.sin((x + scrollPx * 0.3) * 0.008) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, 560);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();

  if (stage.id === 'farmyard') drawFarmScenery(ctx, scrollPx, time);
  if (stage.id === 'barn') drawBarnScenery(ctx, scrollPx, time);
  if (stage.id === 'kitchen') drawKitchenScenery(ctx, scrollPx, time);
}

function drawFarmScenery(ctx, scrollPx, time) {
  // The red barn, sitting still at the left of the farmyard.
  const bx = 90 - ((scrollPx * 0.25) % 1600);
  if (bx > -320 && bx < 1300) {
    rect(ctx, bx, 380, 220, 180, PAL.barnRed);
    poly(ctx, [[bx - 16, 384], [bx + 110, 300], [bx + 236, 384]], PAL.barnRoof);
    rect(ctx, bx + 86, 440, 48, 120, '#5c2e18');
    poly(ctx, [[bx + 86, 440], [bx + 110, 416], [bx + 134, 440]], '#5c2e18');
    rect(ctx, bx + 30, 400, 34, 34, PAL.cream);
    rect(ctx, bx + 156, 400, 34, 34, PAL.cream);
    ctx.strokeStyle = PAL.cream;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 30, 400, 34, 34);
    ctx.strokeRect(bx + 156, 400, 34, 34);
  }
  // A row of pumpkins along the ground.
  for (let i = 0; i < 5; i += 1) {
    const px = ((i * 340 - scrollPx * 0.6) % 1500 + 1500) % 1500 - 80;
    ellipse(ctx, px, GROUND_Y - 14, 26, 18, '#e07a1f');
    ellipse(ctx, px - 8, GROUND_Y - 14, 14, 16, '#d96a12');
    ellipse(ctx, px + 8, GROUND_Y - 14, 14, 16, '#d96a12');
    rect(ctx, px - 2, GROUND_Y - 36, 5, 10, '#4a6e2a');
  }
  // Corn stalks swaying at the back.
  for (let i = 0; i < 6; i += 1) {
    const sx = ((i * 260 - scrollPx * 0.5) % 1400 + 1400) % 1400 - 60;
    const sway = Math.sin(time * 1.4 + i) * 4;
    ctx.strokeStyle = '#4a6e2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, GROUND_Y);
    ctx.quadraticCurveTo(sx + sway, GROUND_Y - 60, sx + sway * 2, GROUND_Y - 110);
    ctx.stroke();
    ellipse(ctx, sx + sway * 2 - 8, GROUND_Y - 88, 12, 6, '#6e9a2a');
    ellipse(ctx, sx + sway * 2 + 8, GROUND_Y - 96, 12, 6, '#e8c25a');
  }
}

function drawBarnScenery(ctx, scrollPx, time) {
  // A sunlit barn: bright light shafts pour through the roof gaps, so the
  // interior reads as warm and clear, never dark. Light wood everywhere.
  ctx.fillStyle = 'rgba(255, 240, 190, 0.35)';
  for (let i = 0; i < 3; i += 1) {
    const sx = ((i * 520 - scrollPx * 0.3) % 1500 + 1500) % 1500 - 100;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 90, 0);
    ctx.lineTo(sx + 220, GROUND_Y);
    ctx.lineTo(sx + 90, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  // Wooden beams across the top, in light honey wood.
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(0, 0, VIEW.width, 26);
  for (let i = 0; i < 5; i += 1) {
    const bx = ((i * 320 - scrollPx * 0.4) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(bx, 26, 26, 90);
  }
  // Hanging lamps with a bright warm glow, swaying gently.
  for (let i = 0; i < 3; i += 1) {
    const lx = ((i * 480 - scrollPx * 0.35) % 1400 + 1400) % 1400 - 40;
    const sway = Math.sin(time * 0.9 + i * 2) * 8;
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx + sway, 26);
    ctx.lineTo(lx + sway, 120);
    ctx.stroke();
    circle(ctx, lx + sway, 138, 52, 'rgba(255, 200, 90, 0.28)');
    circle(ctx, lx + sway, 138, 22, '#ffc21a');
    poly(ctx, [[lx + sway - 16, 128], [lx + sway + 16, 128], [lx + sway + 8, 112], [lx + sway - 8, 112]], '#3a3a42');
  }
  // Barrels and sacks along the floor, in light wood.
  for (let i = 0; i < 4; i += 1) {
    const bx = ((i * 380 - scrollPx * 0.55) % 1500 + 1500) % 1500 - 90;
    ellipse(ctx, bx, GROUND_Y - 26, 24, 30, '#a8763e');
    rect(ctx, bx - 24, GROUND_Y - 44, 48, 6, '#8a5a2b');
    rect(ctx, bx - 24, GROUND_Y - 14, 48, 6, '#8a5a2b');
  }
}

function drawKitchenScenery(ctx, scrollPx, time) {
  // A bright, warm kitchen in daylight: a big window shows a blue sky and
  // sun, and the light spills across cream walls. Nothing here is dark.
  rect(ctx, 120, 90, 190, 150, '#7fb6e8');
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 10;
  ctx.strokeRect(120, 90, 190, 150);
  circle(ctx, 260, 140, 24, '#ffd94d');
  ellipse(ctx, 170, 120, 30, 10, 'rgba(255,255,255,0.9)');
  ellipse(ctx, 210, 200, 34, 10, 'rgba(255,255,255,0.9)');
  ellipse(ctx, 285, 190, 26, 9, 'rgba(255,255,255,0.9)');
  // Sunlight spilling from the window onto the floor.
  ctx.fillStyle = 'rgba(255, 230, 150, 0.3)';
  ctx.beginPath();
  ctx.moveTo(120, 240);
  ctx.lineTo(310, 240);
  ctx.lineTo(430, GROUND_Y);
  ctx.lineTo(200, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Hanging pots and pans.
  for (let i = 0; i < 3; i += 1) {
    const px = 520 + i * 150;
    const sway = Math.sin(time * 0.8 + i) * 3;
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + sway, 30);
    ctx.lineTo(px + sway, 84);
    ctx.stroke();
    circle(ctx, px + sway, 108, 26, '#5a5a62');
    circle(ctx, px + sway, 108, 18, '#3a3a42');
  }
  // A dresser with plates on the right.
  rect(ctx, 1050, 380, 170, 180, PAL.wood);
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      circle(ctx, 1085 + c * 50, 410 + r * 52, 16, PAL.cream);
      circle(ctx, 1085 + c * 50, 410 + r * 52, 10, '#e8d9b8');
    }
  }
}

// ---------------------------------------------------------------------------
// Ground: grass in the farmyard, wood floor in the barn, tiles in the kitchen.
// ---------------------------------------------------------------------------
export function drawGround(ctx, stage, scrollPx) {
  if (stage.id === 'farmyard') {
    rect(ctx, 0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y, '#7a9a4e');
    rect(ctx, 0, GROUND_Y, VIEW.width, 10, '#5c7a38');
    // Grass tufts scrolling by.
    ctx.strokeStyle = '#5c7a38';
    ctx.lineWidth = 3;
    for (let x = -((scrollPx * 1.0) % 90); x < VIEW.width; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 46);
      ctx.lineTo(x + 6, GROUND_Y + 30);
      ctx.moveTo(x + 12, GROUND_Y + 46);
      ctx.lineTo(x + 16, GROUND_Y + 32);
      ctx.stroke();
    }
  } else if (stage.id === 'barn') {
    rect(ctx, 0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y, '#b98a4e');
    ctx.strokeStyle = '#a8763e';
    ctx.lineWidth = 2;
    for (let x = -((scrollPx * 1.0) % 120); x < VIEW.width; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x, VIEW.height);
      ctx.stroke();
    }
    rect(ctx, 0, GROUND_Y, VIEW.width, 8, '#c9a25e');
  } else {
    // Kitchen checkerboard tiles, bright cream and warm tan.
    const tile = 64;
    for (let row = 0; row < 2; row += 1) {
      for (let col = -1; col < VIEW.width / tile + 1; col += 1) {
        const x = col * tile - ((scrollPx * 1.0) % tile);
        const dark = (row + col) % 2 === 0;
        rect(ctx, x, GROUND_Y + row * 60, tile, 60, dark ? '#e0b070' : '#fff3d6');
      }
    }
    rect(ctx, 0, GROUND_Y, VIEW.width, 8, '#c98f4e');
  }
}

// ---------------------------------------------------------------------------
// Wattle the turkey. Poses: running, jumping (wings spread), ducking low,
// hiding (only the tail fan shows above the hay), dashing (feather burst).
// ---------------------------------------------------------------------------
export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const hidden = turkey.hidden;
  const ducking = turkey.ducking;
  const blink = turkey.invulnerable && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  ctx.save();
  ctx.translate(x + 32, y + 35);

  if (hidden) {
    // Only the tail fan sticks out of the hay.
    for (let i = 0; i < 5; i += 1) {
      const ang = (-70 + i * 35) * (Math.PI / 180);
      ctx.save();
      ctx.rotate(ang);
      ellipse(ctx, 0, -34, 9, 26, PAL.turkeyTail[i]);
      ctx.restore();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    return;
  }

  const air = !turkey.onGround;
  const runSwing = air ? 0 : Math.sin(turkey.runPhase) * 0.5;

  // Tail fan (behind the body).
  for (let i = 0; i < 5; i += 1) {
    const spread = air ? 1.25 : 1;
    const ang = (-64 + i * 32) * spread * (Math.PI / 180);
    ctx.save();
    ctx.translate(-16, -6);
    ctx.rotate(ang);
    ellipse(ctx, 0, -26, 9, 24, PAL.turkeyTail[i]);
    ctx.restore();
  }

  if (ducking) {
    // Low and flat: body squashed, head forward.
    ellipse(ctx, 0, 12, 34, 16, PAL.turkeyBody);
    ellipse(ctx, 22, 2, 12, 10, PAL.turkeyBody);
    circle(ctx, 32, -2, 5, PAL.beak);
    poly(ctx, [[30, 2], [42, 5], [30, 8]], PAL.beak);
    ellipse(ctx, 26, 8, 4, 7, PAL.wattle);
    circle(ctx, 28, -4, 2.5, '#1a1a1a');
  } else {
    // Body.
    ellipse(ctx, 0, 0, 26, 30, PAL.turkeyBody);
    ellipse(ctx, -6, 8, 18, 20, PAL.turkeyDark);
    // Wing: up when jumping, pumping when running.
    const wingLift = air ? -0.9 : runSwing * 0.4;
    ctx.save();
    ctx.translate(4, -4);
    ctx.rotate(wingLift);
    ellipse(ctx, 6, 0, 18, 10, PAL.turkeyDark);
    ctx.restore();
    // Head and neck.
    ellipse(ctx, 18, -26, 9, 14, PAL.turkeyBody);
    circle(ctx, 22, -36, 9, PAL.turkeyBody);
    // Beak, wattle, eye.
    poly(ctx, [[28, -38], [42, -34], [28, -30]], PAL.beak);
    ellipse(ctx, 24, -26, 4, 8, PAL.wattle);
    circle(ctx, 25, -38, 3, '#fff');
    circle(ctx, 26, -38, 1.8, '#1a1a1a');
    // Legs: two, alternating while running; tucked while airborne.
    ctx.strokeStyle = PAL.leg;
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (air) {
      ctx.moveTo(-6, 26);
      ctx.lineTo(-10, 38);
      ctx.moveTo(8, 26);
      ctx.lineTo(12, 38);
    } else {
      ctx.moveTo(-6, 26);
      ctx.lineTo(-6 + Math.sin(turkey.runPhase) * 10, 40);
      ctx.moveTo(8, 26);
      ctx.lineTo(8 - Math.sin(turkey.runPhase) * 10, 40);
    }
    ctx.stroke();
  }

  // Feather burst while dashing.
  if (turkey.isDashing) {
    for (let i = 0; i < 6; i += 1) {
      const a = time * 9 + i;
      const px = -30 - ((time * 260 + i * 13) % 70);
      const py = -20 + Math.sin(a) * 18;
      ellipse(ctx, px, py, 7, 4, i % 2 ? '#fff3d6' : PAL.turkeyTail[i % 5]);
    }
  }

  ctx.restore();
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// Farmer Silas: straw hat, red plaid shirt, overalls, boots, big moustache.
// Running with pumping arms; when searching he stops, scratches his head and
// looks left and right.
// ---------------------------------------------------------------------------
export function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  const y = GROUND_Y;
  const searching = farmer.searching;
  const swing = Math.sin(farmer.runPhase) * 0.55;

  ctx.save();
  ctx.translate(x + 34, y);

  // Legs (running) or planted (searching).
  ctx.strokeStyle = PAL.farmerOveralls;
  ctx.lineWidth = 11;
  ctx.beginPath();
  if (searching) {
    ctx.moveTo(-6, -52);
    ctx.lineTo(-10, 0);
    ctx.moveTo(8, -52);
    ctx.lineTo(12, 0);
  } else {
    ctx.moveTo(-6, -52);
    ctx.lineTo(-6 + swing * 16, 0);
    ctx.moveTo(8, -52);
    ctx.lineTo(8 - swing * 16, 0);
  }
  ctx.stroke();
  // Boots.
  ctx.fillStyle = PAL.farmerBoot;
  ellipse(ctx, -6 + (searching ? -4 : swing * 16), -4, 12, 6, PAL.farmerBoot);
  ellipse(ctx, 8 + (searching ? 4 : -swing * 16), -4, 12, 6, PAL.farmerBoot);

  // Body: overalls over a red plaid shirt.
  rect(ctx, -18, -104, 38, 56, PAL.farmerShirt);
  rect(ctx, -16, -100, 34, 50, PAL.farmerOveralls);
  rect(ctx, -16, -100, 34, 12, PAL.farmerOveralls);
  // Plaid lines on the shirt sleeves.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -92);
  ctx.lineTo(20, -92);
  ctx.moveTo(-18, -80);
  ctx.lineTo(20, -80);
  ctx.stroke();

  // Arms: pumping while running; one hand on the chin while searching.
  ctx.strokeStyle = PAL.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  if (searching) {
    const look = Math.sin(farmer.lookTimer * 2.4) * 10;
    ctx.moveTo(-14, -96);
    ctx.lineTo(-24, -70);
    ctx.moveTo(14, -96);
    ctx.lineTo(22 + look * 0.4, -118);
  } else {
    ctx.moveTo(-14, -96);
    ctx.lineTo(-26, -70 - swing * 12);
    ctx.moveTo(14, -96);
    ctx.lineTo(26, -70 + swing * 12);
  }
  ctx.stroke();

  // Head.
  circle(ctx, 2, -122, 15, PAL.farmerSkin);
  // Moustache.
  ctx.fillStyle = '#4a2e14';
  ellipse(ctx, -2, -114, 8, 3, '#4a2e14');
  ellipse(ctx, 8, -114, 8, 3, '#4a2e14');
  // Eyes: angry dots, or narrowed while searching.
  circle(ctx, -2, -126, 2.4, '#1a1a1a');
  circle(ctx, 8, -126, 2.4, '#1a1a1a');
  // Straw hat.
  ellipse(ctx, 2, -134, 22, 6, PAL.farmerHat);
  poly(ctx, [[-12, -134], [-8, -152], [14, -152], [18, -134]], PAL.farmerHat);
  rect(ctx, -10, -140, 26, 4, '#8a5a2b');

  // The net he carries, bouncing on his back while he runs.
  ctx.strokeStyle = '#7a5a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-26, -108, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-26, -96);
  ctx.lineTo(-34, -78);
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Obstacles, pickups, haystacks, the Freedom Gate.
// ---------------------------------------------------------------------------
export function drawObstacle(ctx, kind, x, swingPhase, time) {
  const def = OBSTACLE_DEFS[kind];
  const top = GROUND_Y - def.h;
  switch (kind) {
    case 'fence': {
      ctx.fillStyle = PAL.wood;
      ctx.fillRect(x, top + 6, 6, def.h - 6);
      ctx.fillRect(x + def.w - 6, top + 6, 6, def.h - 6);
      ctx.fillRect(x - 2, top + 12, def.w + 4, 9);
      ctx.fillRect(x - 2, top + 34, def.w + 4, 9);
      break;
    }
    case 'haybale': {
      ellipse(ctx, x + def.w / 2, GROUND_Y - 26, 36, 26, PAL.hay);
      ellipse(ctx, x + def.w / 2, GROUND_Y - 26, 26, 18, PAL.hayDark);
      ctx.strokeStyle = '#8a6a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + def.w / 2, GROUND_Y - 26, 20, 0.4, Math.PI - 0.4);
      ctx.stroke();
      break;
    }
    case 'crate': {
      rect(ctx, x, top, def.w, def.h, PAL.wood);
      ctx.strokeStyle = PAL.woodDark;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 3, top + 3, def.w - 6, def.h - 6);
      ctx.beginPath();
      ctx.moveTo(x + 3, top + 3);
      ctx.lineTo(x + def.w - 3, top + def.h - 3);
      ctx.moveTo(x + def.w - 3, top + 3);
      ctx.lineTo(x + 3, top + def.h - 3);
      ctx.stroke();
      break;
    }
    case 'table': {
      rect(ctx, x, top, def.w, 12, PAL.wood);
      rect(ctx, x + 8, top + 12, 8, def.h - 12, PAL.woodDark);
      rect(ctx, x + def.w - 16, top + 12, 8, def.h - 12, PAL.woodDark);
      // A plate and a candle on top.
      circle(ctx, x + 26, top - 4, 10, PAL.cream);
      rect(ctx, x + 64, top - 18, 5, 18, '#fff3d6');
      circle(ctx, x + 66, top - 22, 5, '#ffc21a');
      break;
    }
    case 'oven': {
      // A big kitchen oven, its door glowing with fire.
      rect(ctx, x, top, def.w, def.h, PAL.ovenMetal);
      rect(ctx, x + 8, top + 8, def.w - 16, 18, '#2a2a32');
      rect(ctx, x + 14, top + 38, def.w - 28, 52, '#1c1c22');
      const flicker = 0.75 + Math.sin(time * 11) * 0.15 + Math.sin(time * 23) * 0.1;
      ctx.fillStyle = `rgba(255, 122, 26, ${flicker})`;
      ctx.fillRect(x + 18, top + 42, def.w - 36, 44);
      ctx.fillStyle = `rgba(255, 194, 26, ${flicker * 0.9})`;
      ctx.fillRect(x + 26, top + 50, def.w - 52, 28);
      // Door handle and feet.
      rect(ctx, x + 20, top + 30, def.w - 40, 5, '#9aa2ad');
      rect(ctx, x + 6, GROUND_Y - 6, 10, 6, '#2a2a32');
      rect(ctx, x + def.w - 16, GROUND_Y - 6, 10, 6, '#2a2a32');
      // Heat shimmer glow above.
      circle(ctx, x + def.w / 2, top - 8, 30, 'rgba(255, 122, 26, 0.12)');
      break;
    }
    case 'knife': {
      // A carving knife on a thick brown rope, swinging like a pendulum.
      const pivotX = x + 13;
      const pivotY = 40;
      const angle = Math.sin(swingPhase) * 0.55;
      const len = GROUND_Y - 58 - pivotY;
      const bx = pivotX + Math.sin(angle) * len;
      const by = pivotY + Math.cos(angle) * len;
      ctx.strokeStyle = '#7a5a2a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(angle);
      // Handle then blade, pointing down.
      rect(ctx, -4, -26, 8, 22, '#4a2e14');
      poly(ctx, [[-7, -4], [7, -4], [4, 30], [0, 38], [-4, 30]], PAL.blade);
      ctx.fillStyle = PAL.bladeDark;
      ctx.fillRect(-7, -4, 3, 30);
      ctx.restore();
      // A small hook at the pivot.
      circle(ctx, pivotX, pivotY, 5, '#2e1c0e');
      break;
    }
    case 'line': {
      // A clothesline between two posts, a sheet hanging down to chest height.
      ctx.strokeStyle = PAL.woodDark;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x, GROUND_Y - 96);
      ctx.moveTo(x + def.w, GROUND_Y);
      ctx.lineTo(x + def.w, GROUND_Y - 96);
      ctx.stroke();
      ctx.strokeStyle = '#3a2415';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 96);
      ctx.lineTo(x + def.w, GROUND_Y - 96);
      ctx.stroke();
      // The sheet: white with a red stripe, hanging to 45px above the ground.
      rect(ctx, x + 14, GROUND_Y - 96, 62, 51, '#fff8ea');
      rect(ctx, x + 14, GROUND_Y - 60, 62, 8, '#c94f2b');
      circle(ctx, x + 20, GROUND_Y - 96, 3, '#8a5a2b');
      circle(ctx, x + 70, GROUND_Y - 96, 3, '#8a5a2b');
      break;
    }
    default:
      break;
  }
}

export function drawPickup(ctx, kind, x, y, time) {
  const bob = Math.sin(time * 3 + x * 0.05) * 4;
  const yy = y + bob;
  if (kind === 'corn') {
    ellipse(ctx, x + 10, yy + 12, 11, 16, '#e8c25a');
    ellipse(ctx, x + 10, yy + 12, 6, 14, '#f5d97a');
    poly(ctx, [[x - 2, yy + 20], [x + 6, yy + 30], [x + 12, yy + 20]], '#4a6e2a');
    poly(ctx, [[x + 8, yy + 20], [x + 16, yy + 30], [x + 22, yy + 20]], '#4a6e2a');
  } else if (kind === 'pie') {
    poly(ctx, [[x, yy + 22], [x + 34, yy + 22], [x + 30, yy + 4], [x + 4, yy + 4]], '#c97e35');
    poly(ctx, [[x, yy + 22], [x + 34, yy + 22], [x + 30, yy + 16], [x + 4, yy + 16]], '#8a5a2b');
    ellipse(ctx, x + 17, yy + 4, 12, 5, '#fff3d6');
    circle(ctx, x + 17, yy - 2, 3, '#d93a2b');
  } else if (kind === 'feather') {
    ctx.save();
    ctx.translate(x + 12, yy + 12);
    ctx.rotate(-0.5 + Math.sin(time * 2) * 0.12);
    ellipse(ctx, 0, 0, 7, 16, '#fff3d6');
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();
  }
  // A soft glint so pickups read at a glance.
  circle(ctx, x + 12, yy + 12, 22, 'rgba(255, 240, 180, 0.12)');
}

export function drawHaystack(ctx, x) {
  ellipse(ctx, x + 60, GROUND_Y - 34, 62, 40, PAL.hay);
  ellipse(ctx, x + 60, GROUND_Y - 34, 44, 28, PAL.hayDark);
  ctx.strokeStyle = '#8a6a1a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 60 + i * 18, GROUND_Y - 66);
    ctx.lineTo(x + 60 + i * 22, GROUND_Y - 12);
    ctx.stroke();
  }
}

export function drawGate(ctx, x, time) {
  // The Freedom Gate: a wooden arch with an autumn garland and a banner.
  const glow = 0.5 + Math.sin(time * 2) * 0.12;
  circle(ctx, x + 60, GROUND_Y - 130, 120, `rgba(255, 210, 90, ${glow * 0.25})`);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x, GROUND_Y - 240, 18, 240);
  ctx.fillRect(x + 102, GROUND_Y - 240, 18, 240);
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(x - 8, GROUND_Y - 252, 136, 20);
  // Garland: leaves and pumpkins strung across the arch.
  for (let i = 0; i < 7; i += 1) {
    const gx = x + 6 + i * 18;
    const gy = GROUND_Y - 240 + Math.sin((i / 6) * Math.PI) * 14;
    circle(ctx, gx, gy, 7, PAL.leaf[i % PAL.leaf.length]);
  }
  // The banner.
  rect(ctx, x + 8, GROUND_Y - 214, 104, 34, '#c94f2b');
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FREEDOM', x + 60, GROUND_Y - 196);
  // Golden light spilling out past the gate.
  const grad = ctx.createLinearGradient(x, 0, x + 140, 0);
  grad.addColorStop(0, 'rgba(255, 210, 90, 0)');
  grad.addColorStop(1, 'rgba(255, 210, 90, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(x + 120, GROUND_Y - 240, 120, 240);
}

// ---------------------------------------------------------------------------
// Ambient autumn leaves drifting through the scene.
// ---------------------------------------------------------------------------
export function drawLeaves(ctx, leaves) {
  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(leaf.sway) * 0.8);
    ellipse(ctx, 0, 0, leaf.s, leaf.s * 0.6, PAL.leaf[Math.floor(leaf.s) % PAL.leaf.length]);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Screens: title, caught, escaped, paused. Drawn over the world.
// ---------------------------------------------------------------------------
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30, 18, 8, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8c25a';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, best, time) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 240, 84, 800, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText("WATTLE'S GREAT", 640, 168);
  ctx.fillText('THANKSGIVING ESCAPE', 640, 228);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('One turkey. One farmer. Three days to Thanksgiving.', 640, 272);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#e8c25a';
  ctx.fillText('SPACE / CLICK — jump (twice = double flap)      S — duck / slide', 640, 330);
  ctx.fillText('SHIFT — feather dash      H — hide in hay      P — pause      M — mute', 640, 362);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Grab corn (+50) and pie (+100). Dodge the oven and the knife.', 640, 402);
  ctx.fillText('Reach the Freedom Gate at 1,800 m — or Farmer Silas nets you.', 640, 432);
  if (best > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`Best score: ${best}`, 640, 472);
  }
  const pulse = 0.65 + Math.sin(time * 3) * 0.35;
  ctx.fillStyle = `rgba(255, 217, 77, ${pulse})`;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('PRESS SPACE TO START', 640, 522);
}

export function drawCaught(ctx, score, distanceM, best, time) {
  ctx.fillStyle = 'rgba(60, 8, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 320, 150, 640, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6a4d';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('CAUGHT!', 640, 232);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Farmer Silas netted Wattle with 3 days to go.', 640, 278);
  ctx.fillText('Thanksgiving dinner is back on the menu.', 640, 308);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#e8c25a';
  ctx.fillText(`Score: ${score}      Distance: ${Math.floor(distanceM)} m / 1,800 m`, 640, 362);
  ctx.fillText(`Best score: ${best}`, 640, 396);
  const pulse = 0.65 + Math.sin(time * 3) * 0.35;
  ctx.fillStyle = `rgba(255, 217, 77, ${pulse})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('PRESS R TO RUN AGAIN', 640, 486);
}

export function drawEscaped(ctx, score, distanceM, best, time) {
  ctx.fillStyle = 'rgba(20, 50, 16, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 300, 130, 680, 410);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('ESCAPED!', 640, 214);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Wattle slipped the gate with the sun on his back.', 640, 260);
  ctx.fillText('Thanksgiving is cancelled — at least for one turkey.', 640, 292);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#e8c25a';
  ctx.fillText(`Score: ${score}      Distance: ${Math.floor(distanceM)} m / 1,800 m`, 640, 346);
  ctx.fillText(`Best score: ${best}`, 640, 380);
  const pulse = 0.65 + Math.sin(time * 3) * 0.35;
  ctx.fillStyle = `rgba(255, 217, 77, ${pulse})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('PRESS R TO RUN AGAIN', 640, 500);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('PAUSED', 640, 340);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Press P to keep running', 640, 388);
}
