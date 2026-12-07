/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Blotting Ink Hazard Entity — Milestone 13
 *
 * Represents moving blotting ink spills that patrol, orbit, or oscillate
 * across parchment channels and rigs, obstructing water routes.
 */

import { GameConfig } from '../config/GameConfig.js';

export const HAZARD_PATTERNS = Object.freeze({
  PATROL: 'patrol',
  ORBIT: 'orbit',
  OSCILLATE: 'oscillate',
  STATIC: 'static'
});

export class InkHazard {
  /**
   * @param {Object} config
   * @param {string|number} [config.id]
   * @param {number} config.x
   * @param {number} config.y
   * @param {number} [config.radius=24]
   * @param {string} [config.pattern='patrol'] - patrol | orbit | oscillate | static
   * @param {number} [config.speed=55]
   * @param {{ x: number, y: number }} [config.direction] - Normalized movement vector for patrol
   * @param {{ minX: number, maxX: number, minY: number, maxY: number }} [config.bounds]
   * @param {number} [config.orbitRadius=48]
   * @param {number} [config.amplitude=42]
   * @param {number} [config.phaseOffset=0]
   */
  constructor(config = {}) {
    this.id = config.id ?? `ink-${Math.random().toString(36).slice(2, 7)}`;
    this.initialX = config.x ?? 640;
    this.initialY = config.y ?? 360;
    this.x = this.initialX;
    this.y = this.initialY;

    this.baseRadius = config.radius ?? 24;
    this.radius = this.baseRadius;
    this.pattern = config.pattern ?? HAZARD_PATTERNS.PATROL;
    this.speed = config.speed ?? 55;

    const dir = config.direction ?? { x: 1, y: 0 };
    const dirLen = Math.hypot(dir.x, dir.y) || 1;
    this.initialDir = { x: dir.x / dirLen, y: dir.y / dirLen };
    this.dirX = this.initialDir.x;
    this.dirY = this.initialDir.y;

    this.bounds = config.bounds ?? {
      minX: this.initialX - 90,
      maxX: this.initialX + 90,
      minY: this.initialY - 90,
      maxY: this.initialY + 90
    };

    this.orbitRadius = config.orbitRadius ?? 48;
    this.amplitude = config.amplitude ?? 42;
    this.phaseOffset = config.phaseOffset ?? 0;

    this.time = 0;
    this.isObstructing = false;
    this.hitFlash = 0;
  }

  /**
   * Restores the ink hazard to its initial position, direction, and timers.
   */
  reset() {
    this.x = this.initialX;
    this.y = this.initialY;
    this.dirX = this.initialDir.x;
    this.dirY = this.initialDir.y;
    this.radius = this.baseRadius;
    this.time = 0;
    this.isObstructing = false;
    this.hitFlash = 0;
  }

  /**
   * Advances hazard movement according to its pattern and enforces bounds.
   * @param {number} dt
   */
  update(dt) {
    if (dt <= 0) {
      return;
    }

    this.time += dt;
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt * 2.5);
    }

    // Subtle organic breathing of the ink blot
    this.radius = this.baseRadius * (1 + 0.06 * Math.sin(this.time * 3.2 + this.phaseOffset));

    if (this.pattern === HAZARD_PATTERNS.PATROL) {
      this.x += this.dirX * this.speed * dt;
      this.y += this.dirY * this.speed * dt;

      if (this.x < this.bounds.minX) {
        this.x = this.bounds.minX;
        this.dirX = Math.abs(this.dirX);
      } else if (this.x > this.bounds.maxX) {
        this.x = this.bounds.maxX;
        this.dirX = -Math.abs(this.dirX);
      }

      if (this.y < this.bounds.minY) {
        this.y = this.bounds.minY;
        this.dirY = Math.abs(this.dirY);
      } else if (this.y > this.bounds.maxY) {
        this.y = this.bounds.maxY;
        this.dirY = -Math.abs(this.dirY);
      }
    } else if (this.pattern === HAZARD_PATTERNS.ORBIT) {
      const angularRate = this.speed / Math.max(12, this.orbitRadius);
      const angle = this.time * angularRate + this.phaseOffset;
      this.x = this.initialX + Math.cos(angle) * this.orbitRadius;
      this.y = this.initialY + Math.sin(angle) * this.orbitRadius;
    } else if (this.pattern === HAZARD_PATTERNS.OSCILLATE) {
      const freq = this.speed / Math.max(16, this.amplitude);
      const offset = Math.sin(this.time * freq + this.phaseOffset) * this.amplitude;
      this.x = this.initialX + this.initialDir.x * offset;
      this.y = this.initialY + this.initialDir.y * offset;
    }
  }

  /**
   * Returns collision circle geometry.
   * @returns {{ x: number, y: number, radius: number }}
   */
  getCollisionCircle() {
    return { x: this.x, y: this.y, radius: this.radius };
  }

  /**
   * Renders the animated blotting ink spill with organic lobes and droplets.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const { palette } = GameConfig;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Warning halo when obstructing a parcel or screw
    if (this.isObstructing || this.hitFlash > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 7, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(168, 48, 36, ${Math.max(0.35, this.hitFlash)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Organic ink-blot silhouette using 10 undulating lobes
    const lobes = 10;
    ctx.beginPath();
    for (let i = 0; i <= lobes; i += 1) {
      const a = (i / lobes) * Math.PI * 2;
      const wobble = 1 + 0.14 * Math.sin(a * 3 + this.time * 2.8 + this.phaseOffset);
      const r = this.radius * wobble;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = palette.inkHazard;
    ctx.fill();

    // Subtle sepia/bronze rim to read cleanly against parchment
    ctx.strokeStyle = palette.mutedBrown;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glossy ink sheen
    ctx.beginPath();
    ctx.arc(-this.radius * 0.28, -this.radius * 0.28, this.radius * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 232, 207, 0.22)';
    ctx.fill();

    // Two orbiting satellite ink droplets
    for (let k = 0; k < 2; k += 1) {
      const ang = this.time * (1.8 + k * 0.7) + k * Math.PI + this.phaseOffset;
      const dist = this.radius * 1.18;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, 3 + k, 0, Math.PI * 2);
      ctx.fillStyle = palette.inkBlack;
      ctx.fill();
    }

    ctx.restore();
  }
}
