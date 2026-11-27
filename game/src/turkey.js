// Wattle, the turkey. Owns the player's physics: running, jumping with a
// double flap, ducking/sliding, the feather-burst dash, and hiding in hay.
// The turkey's screen x is fixed; the world scrolls past it, and distance is
// measured from how far the world has scrolled.
import { GROUND_Y, TURKEY_X, GRAVITY, JUMP_V, FLAP_V, MAX_FALL, DASH_SECONDS, DASH_SPEED_MULT, FEATHERS_MAX, HEARTS_MAX } from './config.js';

export const TURKEY_W = 64;
export const TURKEY_H = 70;

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y - TURKEY_H;
    this.vy = 0;
    this.onGround = true;
    this.justLanded = false; // true for one frame when the turkey touches down
    this.flapsLeft = 1; // one extra flap in the air (double jump)
    this.ducking = false;
    this.hidden = false;
    this.dashTime = 0; // seconds of dash remaining
    this.hurtTime = 0; // seconds of invulnerability remaining
    this.hearts = HEARTS_MAX;
    this.feathers = 1; // starts with one feather to dash with
    this.corn = 0;
    this.pies = 0;
    this.runPhase = 0; // leg cycle for the run animation
    this.facingRight = true;
  }

  // The hitbox is smaller than the drawing on purpose: a graze is not a hit.
  hitbox() {
    if (this.ducking) return { x: this.x + 8, y: this.y + 30, w: 56, h: 34 };
    return { x: this.x + 14, y: this.y + 8, w: 40, h: 58 };
  }

  get width() {
    return TURKEY_W;
  }

  get height() {
    return this.ducking ? 40 : TURKEY_H;
  }

  get isDashing() {
    return this.dashTime > 0;
  }

  get invulnerable() {
    return this.hurtTime > 0;
  }

  jump() {
    if (this.hidden) return false;
    if (this.onGround) {
      this.vy = JUMP_V;
      this.onGround = false;
      this.flapsLeft = 1;
      this.ducking = false;
      return true;
    }
    if (this.flapsLeft > 0) {
      this.vy = Math.min(this.vy, FLAP_V); // a flap is a fresh boost: it must
      // never slow a fast ascent (mashing jump right after jumping keeps height)
      this.flapsLeft -= 1;
      return true;
    }
    return false;
  }

  duck(held) {
    const want = held && this.onGround && !this.hidden;
    if (want !== this.ducking) {
      // Ducking changes the turkey's height: keep its feet planted on the
      // ground instead of letting it dip when the pose changes.
      const feet = this.y + this.height;
      this.ducking = want;
      this.y = feet - this.height;
    } else {
      this.ducking = want;
    }
  }

  dash() {
    if (this.hidden || this.feathers <= 0 || this.isDashing) return false;
    this.feathers -= 1;
    this.dashTime = DASH_SECONDS;
    return true;
  }

  hide(canHide) {
    // Hiding only works pressed against a haystack; the world pauses with it.
    this.hidden = canHide;
    if (this.hidden) {
      this.ducking = false;
      this.vy = 0;
    }
    return this.hidden;
  }

  hurt() {
    if (this.invulnerable || this.hidden) return false;
    this.hearts -= 1;
    this.hurtTime = 1.3;
    return true;
  }

  collect(kind) {
    if (kind === 'corn') this.corn += 1;
    else if (kind === 'pie') this.pies += 1;
    else if (kind === 'feather') this.feathers = Math.min(FEATHERS_MAX, this.feathers + 1);
  }

  step(dt, speed) {
    this.justLanded = false;
    if (this.dashTime > 0) this.dashTime = Math.max(0, this.dashTime - dt);
    if (this.hurtTime > 0) this.hurtTime = Math.max(0, this.hurtTime - dt);
    if (!this.hidden) {
      this.vy = Math.min(MAX_FALL, this.vy + GRAVITY * dt);
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y - this.height) {
        if (!this.onGround) this.justLanded = true;
        this.y = GROUND_Y - this.height;
        this.vy = 0;
        this.onGround = true;
        this.flapsLeft = 1;
      } else {
        this.onGround = false;
      }
      if (this.onGround) this.runPhase += dt * speed * 0.045;
    }
  }

  // Speed multiplier the world applies while the turkey dashes.
  get speedMult() {
    return this.isDashing ? DASH_SPEED_MULT : 1;
  }
}
