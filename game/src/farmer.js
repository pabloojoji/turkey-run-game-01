// Farmer Silas, the chaser. He runs behind Wattle and closes in over time;
// the player keeps him back by dashing, hiding, and collecting. His suspicion
// meter rises while Wattle is visible and near, and drains while Wattle hides
// in hay — when it drains he stops, scratches his head and looks around.
// If the gap closes to a touch, Wattle is caught.
import { FARMER, TURKEY_X } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.startGap; // pixels behind the turkey
    this.suspicion = 35; // 0-100; high means he is on Wattle's tail
    this.searching = false; // true while Wattle hides: he pauses to look around
    this.dazedTime = 0; // seconds Silas stands blinking after a feather dash
    this.runPhase = 0;
    this.lookTimer = 0; // head-turn timer while searching
  }

  get x() {
    return TURKEY_X - this.gap;
  }

  get caught() {
    return this.gap <= FARMER.minGap;
  }

  get proximity() {
    // 0 when far away, 1 when about to grab Wattle — drives the HUD bar.
    return Math.max(0, Math.min(1, 1 - this.gap / FARMER.maxGap));
  }

  gainGround(amount) {
    this.gap = Math.max(FARMER.minGap, this.gap - amount);
  }

  loseGround(amount) {
    this.gap = Math.min(FARMER.maxGap, this.gap + amount);
  }

  // A feather dash throws Silas off his stride: he stands blinking and does
  // not close in while dazed.
  daze(seconds) {
    this.dazedTime = Math.max(this.dazedTime, seconds);
  }

  step(dt, stage, turkeyHidden, turkeyVisibleNear) {
    if (this.dazedTime > 0) this.dazedTime = Math.max(0, this.dazedTime - dt);
    if (turkeyHidden) {
      // He loses the trail: stops, looks around, suspicion drains.
      this.searching = true;
      this.lookTimer += dt;
      this.suspicion = Math.max(0, this.suspicion - 45 * dt);
      this.gap = Math.min(FARMER.maxGap, this.gap + 55 * dt);
    } else {
      this.searching = false;
      // Suspicion grows only while Wattle is visible and CLOSE; it makes him faster.
      if (turkeyVisibleNear) this.suspicion = Math.min(100, this.suspicion + 6 * dt);
      else this.suspicion = Math.max(20, this.suspicion - 4 * dt);
      // A dazed farmer does not close in at all.
      if (this.dazedTime <= 0) {
        const pressure = 0.7 + (this.suspicion / 100) * 0.6;
        this.gap = Math.max(FARMER.minGap, this.gap - stage.closeRate * pressure * dt);
      }
    }
    this.runPhase += dt * (this.searching ? 2 : 14);
  }
}
