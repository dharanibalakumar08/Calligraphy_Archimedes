/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Water Parcel Entity — Milestone 10
 *
 * Represents an individual water parcel that flows through studio channels,
 * is lifted along aligned rotating Archimedes screws, and delivers into
 * upper cisterns under real physics conditions.
 */

import { GameConfig } from '../config/GameConfig.js';

export const PARCEL_STATES = Object.freeze({
  FLOWING: 'FLOWING',
  IN_SCREW: 'IN_SCREW',
  FREEFALL: 'FREEFALL',
  DELIVERED: 'DELIVERED',
  LOST: 'LOST'
});

export class WaterParcel {
  /**
   * @param {Object} config
   * @param {string|number} config.id
   * @param {number} config.x
   * @param {number} config.y
   * @param {number} [config.radius]
   */
  constructor(config = {}) {
    this.id = config.id ?? `parcel-${Math.random().toString(36).slice(2, 7)}`;
    this.x = config.x ?? 210;
    this.y = config.y ?? 540;
    this.vx = 0;
    this.vy = 0;
    this.radius = config.radius ?? GameConfig.waterParcel.radius;

    this.state = PARCEL_STATES.FLOWING;
    this.activeScrewId = null;
    this.screwT = 0;
    this.deliveryPulse = 0;
    this.age = 0;
    this.spillTimer = 0;
  }

  /**
   * Returns true if the parcel is still active in the simulation.
   * @returns {boolean}
   */
  get isActive() {
    return (
      this.state !== PARCEL_STATES.DELIVERED &&
      this.state !== PARCEL_STATES.LOST
    );
  }

  /**
   * Marks the parcel as delivered into a target cistern and starts feedback pulse.
   */
  markDelivered() {
    this.state = PARCEL_STATES.DELIVERED;
    this.vx = 0;
    this.vy = 0;
    this.activeScrewId = null;
    this.deliveryPulse = 1.0;
  }

  /**
   * Marks the parcel as lost (spilled or obstructed).
   */
  markLost() {
    this.state = PARCEL_STATES.LOST;
    this.vx = 0;
    this.vy = 0;
    this.activeScrewId = null;
  }

  /**
   * Advances parcel animation timers.
   * @param {number} dt
   */
  updateVisuals(dt) {
    if (dt <= 0) return;
    this.age += dt;
    if (this.deliveryPulse > 0) {
      this.deliveryPulse = Math.max(0, this.deliveryPulse - dt * 1.8);
    }
  }

  /**
   * Renders the animated water parcel droplet and any delivery ripple feedback.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const { palette } = GameConfig;

    if (this.state === PARCEL_STATES.DELIVERED) {
      if (this.deliveryPulse > 0) {
        ctx.save();
        const ringR = this.radius + (1 - this.deliveryPulse) * 26;
        ctx.strokeStyle = palette.waterHighlight;
        ctx.globalAlpha = this.deliveryPulse;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(this.x, this.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    if (this.state === PARCEL_STATES.LOST) {
      return;
    }

    ctx.save();
    const bob = Math.sin(this.age * 6) * 0.8;

    // Subtle motion wake when flowing or lifting
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 20 || this.state === PARCEL_STATES.IN_SCREW) {
      ctx.beginPath();
      ctx.arc(
        this.x - (this.vx / (speed || 1)) * 6,
        this.y + bob - (this.vy / (speed || 1)) * 6,
        this.radius * 0.65,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(107, 179, 209, 0.35)';
      ctx.fill();
    }

    // Outer ink-edged water droplet
    ctx.beginPath();
    ctx.arc(this.x, this.y + bob, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = palette.waterBlue;
    ctx.fill();
    ctx.strokeStyle = palette.inkBlack;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Inner specular highlight
    ctx.beginPath();
    ctx.arc(
      this.x - this.radius * 0.3,
      this.y + bob - this.radius * 0.3,
      this.radius * 0.32,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = palette.waterFoam;
    ctx.fill();

    ctx.restore();
  }
}
