// The heads-up display for Wattle's Great Thanksgiving Escape — built to be
// one of the game's strengths: big, clear, and readable at a glance. It shows
// everything that matters (score, distance, hearts, corn, feathers, how close
// Farmer Silas is, the stage) plus a full-width progress bar that makes the
// 1,800 m goal and the three stages visible at all times.
import { VIEW, GOAL_M, HEARTS_MAX } from './config.js';

const STRIP_H = 80;
const PROGRESS_Y = 94;
const PROGRESS_H = 16;

function drawHeart(ctx, cx, cy, filled) {
  ctx.fillStyle = filled ? '#d93a2b' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 10);
  ctx.bezierCurveTo(cx - 14, cy - 5, cx - 7, cy - 14, cx, cy - 6);
  ctx.bezierCurveTo(cx + 7, cy - 14, cx + 14, cy - 5, cx, cy + 10);
  ctx.fill();
}

export function drawHUD(ctx, state) {
  const { score, distanceM, turkey, farmer, stage, suspicion } = state;

  // ---- Top strip -----------------------------------------------------------
  ctx.fillStyle = 'rgba(30, 18, 8, 0.82)';
  ctx.fillRect(0, 0, VIEW.width, STRIP_H);
  ctx.fillStyle = '#e8c25a';
  ctx.fillRect(0, STRIP_H, VIEW.width, 3);
  ctx.textBaseline = 'middle';

  // Score (left): big gold number, best score beneath it.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText(`${score}`, 18, 30);
  ctx.fillStyle = '#e8c25a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('SCORE', 18, 64);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`BEST ${state.best}`, 130, 30);

  // Distance (centre-left): big white metres, stage name beneath it.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${Math.floor(distanceM)} / ${GOAL_M} m`, 300, 30);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(stage.name, 300, 64);

  // Hearts.
  for (let i = 0; i < HEARTS_MAX; i += 1) {
    drawHeart(ctx, 588 + i * 40, 38, i < turkey.hearts);
  }

  // Corn and feathers (centre-right): drawn icons + big counts.
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(724, 28, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6e2a';
  ctx.beginPath();
  ctx.moveTo(717, 40);
  ctx.lineTo(724, 49);
  ctx.lineTo(731, 40);
  ctx.fill();
  ctx.save();
  ctx.translate(724, 64);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`${turkey.corn}`, 742, 30);
  ctx.fillText(`${turkey.feathers}`, 742, 64);

  // Farmer Silas proximity bar (right): tall, with a label and a warning word.
  const bx = 860;
  const by = 14;
  const barW = 260;
  const barH = 26;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('FARMER SILAS', bx, by - 2);
  ctx.textAlign = 'right';
  const prox = farmer.proximity;
  ctx.fillText(prox > 0.75 ? 'CLOSING IN!' : prox > 0.45 ? 'ON YOUR TAIL' : 'BEHIND YOU', bx + barW, by - 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath();
  ctx.roundRect(bx, by + 8, barW, barH, 12);
  ctx.fill();
  const barColor = prox > 0.75 ? '#ff4d2b' : prox > 0.45 ? '#ff9a1a' : '#7ac74e';
  ctx.fillStyle = barColor;
  if (prox > 0.01) {
    ctx.beginPath();
    ctx.roundRect(bx, by + 8, Math.max(18, barW * prox), barH, 12);
    ctx.fill();
  }
  // Suspicion meter, thin, under the farmer bar.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.fillRect(bx, by + 40, barW, 6);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(bx, by + 40, barW * (suspicion / 100), 6);
  ctx.fillStyle = '#e8c25a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('SUSPICION', bx, by + 54);

  // Thanksgiving countdown (top-right corner, clear of the farmer bar).
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('3 DAYS TO', VIEW.width - 18, 22);
  ctx.fillText('THANKSGIVING', VIEW.width - 18, 40);

  // ---- Distance progress bar ----------------------------------------------
  // A full-width bar under the strip: gold fill to the turkey's position,
  // ticks where the stages change, and the Freedom Gate at the far end.
  const px0 = 18;
  const px1 = VIEW.width - 18;
  const pw = px1 - px0;
  const progress = Math.max(0, Math.min(1, distanceM / GOAL_M));
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  ctx.beginPath();
  ctx.roundRect(px0, PROGRESS_Y, pw, PROGRESS_H, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  if (progress > 0.005) {
    ctx.beginPath();
    ctx.roundRect(px0, PROGRESS_Y, Math.max(10, pw * progress), PROGRESS_H, 8);
    ctx.fill();
  }
  // Stage boundary ticks + labels, BELOW the bar (clear of the top strip).
  // Dark ink, so they read on every stage's sky — blue, gold or cream.
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 13px Georgia, serif';
  for (const [m, label] of [[600, 'BARN'], [1200, 'KITCHEN']]) {
    const tx = px0 + pw * (m / GOAL_M);
    ctx.fillRect(tx - 1, PROGRESS_Y - 4, 2, PROGRESS_H + 8);
    ctx.fillText(label, tx + 6, PROGRESS_Y + PROGRESS_H + 13);
  }
  // The Freedom Gate at the far end, in barn red.
  ctx.fillStyle = '#a83c2a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('FREEDOM GATE', px1, PROGRESS_Y + PROGRESS_H + 13);
  // The turkey's marker on the bar.
  const mx = px0 + pw * progress;
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(mx, PROGRESS_Y + PROGRESS_H / 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(mx + 6, PROGRESS_Y + PROGRESS_H / 2 - 2);
  ctx.lineTo(mx + 14, PROGRESS_Y + PROGRESS_H / 2 + 1);
  ctx.lineTo(mx + 6, PROGRESS_Y + PROGRESS_H / 2 + 4);
  ctx.fill();
  // "0 m" label under the left end.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('0 m', px0, PROGRESS_Y + PROGRESS_H + 13);

  // ---- Context prompts, bottom centre --------------------------------------
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Georgia, serif';
  if (turkey.hidden) {
    ctx.fillStyle = '#7ae08a';
    ctx.fillText('HIDDEN — Silas is searching… (release H to slip out)', VIEW.width / 2, VIEW.height - 24);
  } else if (state.nearHaystack) {
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('HOLD H TO HIDE IN THE HAY', VIEW.width / 2, VIEW.height - 24);
  } else if (farmer.proximity > 0.75) {
    ctx.fillStyle = '#ff6a4d';
    ctx.fillText('SILAS IS RIGHT BEHIND YOU — DASH (SHIFT) OR HIDE!', VIEW.width / 2, VIEW.height - 24);
  }
}
