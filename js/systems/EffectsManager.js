/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Lightweight Particle & Ripple Visual Effects — Milestone 27
 *
 * Manages water delivery splashes, ink-hazard splatters, and celebration
 * bursts with zero per-frame allocations in steady state.
 */

import { GameConfig } from '../config/GameConfig.js';

export class EffectsManager {
  constructor() {
    this.enabled = true;
    this._bursts = [];
    this._rings = [];
  }

  clear() {
    this._bursts.length = 0;
    this._rings.length = 0;
  }

  /**
   * Emits a water-blue delivery splash and expanding ripple ring.
   * @param {number} x
   * @param {number} y
   */
  spawnDeliveryEffect(x, y) {
    if (!this.enabled) return;
    const { palette } = GameConfig;
    this._rings.push({ x, y, radius: 10, maxRadius: 46, life: 0.55, maxLife: 0.55, color: palette.waterHighlight });
    this._spawnDroplets(x, y, 10, palette.waterBlue, 85);
  }

  /**
   * Emits a dark ink splatter when a parcel collides with a blotting ink spill.
   * @param {number} x
   * @param {number} y
   */
  spawnInkSplash(x, y) {
    if (!this.enabled) return;
    const { palette } = GameConfig;
    this._rings.push({ x, y, radius: 8, maxRadius: 38, life: 0.45, maxLife: 0.45, color: '#9b3d26' });
    this._spawnDroplets(x, y, 12, palette.inkHazard, 110);
  }

  /**
   * Emits a subtle thermal wave ring on expansion/contraction phase transitions.
   * @param {number} x
   * @param {number} y
   * @param {boolean} isExpansion
   */
  spawnThermalPulse(x, y, isExpansion) {
    if (!this.enabled) return;
    this._rings.push({
      x,
      y,
      radius: 14,
      maxRadius: 68,
      life: 0.65,
      maxLife: 0.65,
      color: isExpansion ? '#b85c24' : GameConfig.palette.waterBlue
    });
  }

  /**
   * Emits a celebratory bronze-and-water burst on level completion.
   * @param {number} x
   * @param {number} y
   */
  spawnWinCelebration(x, y) {
    if (!this.enabled) return;
    const { palette } = GameConfig;
    this._rings.push({ x, y, radius: 14, maxRadius: 90, life: 0.8, maxLife: 0.8, color: palette.antiqueBronze });
    this._spawnDroplets(x, y, 18, palette.bronzeHighlight, 140);
  }

  _spawnDroplets(x, y, count, color, speed) {
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
      const spd = speed * (0.55 + (i % 4) * 0.18);
      this._bursts.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        radius: 2 + (i % 3),
        life: 0.55,
        maxLife: 0.55,
        color
      });
    }
  }

  /**
   * Advances all active particle bursts and expanding rings.
   * @param {number} dt
   */
  update(dt) {
    if (dt <= 0) return;

    for (let i = this._rings.length - 1; i >= 0; i -= 1) {
      const r = this._rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this._rings.splice(i, 1);
      }
    }

    for (let i = this._bursts.length - 1; i >= 0; i -= 1) {
      const p = this._bursts[i];
      p.life -= dt;
      if (p.life <= 0) {
        this._bursts.splice(i, 1);
        continue;
      }
      p.vy += 180 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  /**
   * Renders active rings and droplets.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.enabled) return;

    ctx.save();
    for (const r of this._rings) {
      const t = 1 - r.life / r.maxLife;
      const rad = r.radius + (r.maxRadius - r.radius) * t;
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of this._bursts) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
