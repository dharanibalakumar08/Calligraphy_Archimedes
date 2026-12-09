/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Environmental Animation System — Milestone 07
 *
 * Drives ambient studio particles (parchment dust, ink-gold motes),
 * animated water channel ripples, cistern meniscus shimmer, and
 * temperature-responsive visual atmosphere.
 */

import { GameConfig } from '../config/GameConfig.js';

export class EnvironmentAnimator {
  /**
   * @param {Object} [options]
   * @param {number} [options.width]
   * @param {number} [options.height]
   * @param {number} [options.particleCount=28]
   */
  constructor(options = {}) {
    this.width = options.width ?? GameConfig.canvas.logicalWidth;
    this.height = options.height ?? GameConfig.canvas.logicalHeight;
    this.particleCount = options.particleCount ?? 28;

    this.time = 0;
    this.temperatureValue = 0; // -1 (contraction) .. +1 (expansion)
    this.reducedMotion = false;
    this._particles = this._createParticles(this.particleCount);
  }

  /**
   * Initializes deterministic ambient motes within the studio scroll bounds.
   * @param {number} count
   * @returns {Array<Object>}
   */
  _createParticles(count) {
    const margin = GameConfig.canvas.innerMargin + 20;
    const spanX = this.width - margin * 2;
    const spanY = this.height - margin * 2;
    const particles = [];

    let seed = 7071;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: margin + nextRand() * spanX,
        y: margin + nextRand() * spanY,
        vx: (nextRand() - 0.5) * 10,
        vy: -4 - nextRand() * 8,
        radius: 1.2 + nextRand() * 2.2,
        phase: nextRand() * Math.PI * 2,
        alpha: 0.16 + nextRand() * 0.24
      });
    }
    return particles;
  }

  /**
   * Advances environmental animations smoothly using delta-time.
   * @param {number} dt
   * @param {number} [temperatureValue=0]
   */
  update(dt, temperatureValue = 0) {
    if (dt <= 0) {
      return;
    }

    this.temperatureValue = Math.max(-1, Math.min(1, temperatureValue));
    if (this.reducedMotion) {
      return;
    }

    this.time += dt;

    const margin = GameConfig.canvas.innerMargin + 16;
    const maxX = this.width - margin;
    const maxY = this.height - margin;

    // Thermal drift: expansion causes motes to rise briskly, contraction settles them gently
    const thermalVyOffset = -this.temperatureValue * 12;

    for (const p of this._particles) {
      const sway = Math.sin(this.time * 1.1 + p.phase) * 6;
      p.x += (p.vx + sway) * dt;
      p.y += (p.vy + thermalVyOffset) * dt;

      if (p.x < margin) p.x = maxX;
      if (p.x > maxX) p.x = margin;
      if (p.y < margin) p.y = maxY;
      if (p.y > maxY) p.y = margin;
    }
  }

  /**
   * Renders ambient parchment motes and subtle thermal vignette.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderAtmosphere(ctx) {
    const { palette } = GameConfig;
    const temp = this.temperatureValue;

    ctx.save();

    // Ambient floating motes
    for (const p of this._particles) {
      const pulse = 0.7 + 0.3 * Math.sin(this.time * 2.0 + p.phase);
      let color = `rgba(156, 116, 56, ${p.alpha * pulse})`;
      if (temp > 0.25) {
        color = `rgba(212, 134, 58, ${p.alpha * pulse * 1.15})`;
      } else if (temp < -0.25) {
        color = `rgba(43, 109, 140, ${p.alpha * pulse * 1.15})`;
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle parchment edge breathing glow for temperature state
    if (Math.abs(temp) > 0.1) {
      const breath = 0.5 + 0.5 * Math.sin(this.time * 2.4);
      const strength = Math.abs(temp) * (0.04 + 0.03 * breath);
      ctx.strokeStyle = temp > 0
        ? `rgba(205, 138, 62, ${strength * 3})`
        : `rgba(43, 109, 140, ${strength * 3})`;
      ctx.lineWidth = 10;
      const m = GameConfig.canvas.innerMargin + 4;
      ctx.strokeRect(m, m, this.width - m * 2, this.height - m * 2);
    }

    // Subtle ink-dust highlight near top-left scroll
    ctx.fillStyle = palette.inkSoft;
    ctx.restore();
  }

  /**
   * Renders animated flow ripples along studio water channels.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Array<Object>} channels
   */
  renderChannelRipples(ctx, channels) {
    if (!Array.isArray(channels) || channels.length === 0) {
      return;
    }

    const { palette } = GameConfig;
    ctx.save();
    ctx.strokeStyle = palette.waterHighlight;
    ctx.lineWidth = 1.5;

    for (const ch of channels) {
      const dx = ch.x2 - ch.x1;
      const dy = ch.y2 - ch.y1;
      const len = Math.hypot(dx, dy);
      if (len < 12) continue;

      const ux = dx / len;
      const uy = dy / len;
      const spacing = 36;
      const offset = (this.time * 32) % spacing;

      for (let dist = offset; dist < len - 12; dist += spacing) {
        const rx = ch.x1 + ux * dist;
        const ry = ch.y1 + uy * dist;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(rx - ux * 5, ry - uy * 5);
        ctx.lineTo(rx + ux * 5, ry + uy * 5);
        ctx.stroke();

        // Subtle meniscus wave dot
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.arc(rx - uy * 3, ry + ux * 3, 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}
