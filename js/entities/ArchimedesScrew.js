/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Archimedes Screw Entity — Milestone 08
 *
 * Represents a rotatable, pivot-mounted ink-stroke Archimedes screw-pump
 * with configurable geometry, helical spin phase, inclination alignment,
 * pointer hit-testing, and procedural calligraphy/bronze rendering.
 */

import { GameConfig } from '../config/GameConfig.js';

export class ArchimedesScrew {
  /**
   * @param {Object} config
   * @param {string|number} config.id
   * @param {number} config.x - Pivot X in logical coordinates
   * @param {number} config.y - Pivot Y in logical coordinates
   * @param {number} [config.length]
   * @param {number} [config.radius]
   * @param {number} [config.pitch]
   * @param {number} [config.tiltAngle] - Inclination angle in radians
   * @param {number} [config.targetAngle] - Ideal alignment angle in radians
   * @param {number} [config.alignmentTolerance]
   * @param {number} [config.maxAngularSpeed]
   * @param {number} [config.liftSpinSign=1] - +1 for clockwise lift, -1 for anticlockwise
   * @param {string} [config.label]
   */
  constructor(config = {}) {
    const screwCfg = GameConfig.screw;

    this.id = config.id ?? 'screw-1';
    this.label = config.label ?? 'Archimedes Rig';

    this.x = config.x ?? 500;
    this.y = config.y ?? 420;

    this.length = config.length ?? screwCfg.defaultLength;
    this.radius = config.radius ?? screwCfg.defaultRadius;
    this.pitch = config.pitch ?? screwCfg.defaultPitch;

    this.tiltAngle = config.tiltAngle ?? -Math.PI / 4;
    this.targetAngle = config.targetAngle ?? this.tiltAngle;
    this.alignmentTolerance = config.alignmentTolerance ?? GameConfig.physics.alignmentToleranceRad;

    this.minAngle = config.minAngle ?? screwCfg.minAngle;
    this.maxAngle = config.maxAngle ?? screwCfg.maxAngle;

    this.spinPhase = config.spinPhase ?? 0;
    this.angularVelocity = config.angularVelocity ?? 0; // rad/s of helical spin
    this.tiltVelocity = 0; // rad/s of pivot inclination
    this.maxAngularSpeed = config.maxAngularSpeed ?? screwCfg.maxAngularSpeed;
    this.liftSpinSign = config.liftSpinSign === -1 ? -1 : 1;

    this.thermalPitchScale = 1;
    this.thermalSpeedScale = 1;
    this.isAligned = false;

    this._recomputeAlignment();
  }

  /**
   * Returns the world coordinates of the lower intake end (t = 0).
   * @returns {{ x: number, y: number }}
   */
  getIntakePoint() {
    return this.getPointAlongAxis(0);
  }

  /**
   * Returns the world coordinates of the upper discharge end (t = 1).
   * @returns {{ x: number, y: number }}
   */
  getDischargePoint() {
    return this.getPointAlongAxis(1);
  }

  /**
   * Maps normalized axis parameter t in [0, 1] (0 = intake, 1 = discharge) to world coordinates.
   * @param {number} t
   * @returns {{ x: number, y: number }}
   */
  getPointAlongAxis(t) {
    const offset = (t - 0.5) * this.length;
    return {
      x: this.x + Math.cos(this.tiltAngle) * offset,
      y: this.y + Math.sin(this.tiltAngle) * offset
    };
  }

  /**
   * Projects a world point onto the screw's local axis (u along length, v perpendicular).
   * @param {number} px
   * @param {number} py
   * @returns {{ u: number, v: number, t: number }}
   */
  worldToLocal(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    const cos = Math.cos(this.tiltAngle);
    const sin = Math.sin(this.tiltAngle);
    const u = dx * cos + dy * sin;
    const v = -dx * sin + dy * cos;
    const t = u / this.length + 0.5;
    return { u, v, t };
  }

  /**
   * Pointer hit-test against the screw barrel and pivot hub.
   * @param {number} px
   * @param {number} py
   * @returns {boolean}
   */
  containsPoint(px, py) {
    const { u, v } = this.worldToLocal(px, py);
    const halfLen = this.length * 0.5 + 14;
    const hitRadius = this.radius + 14;
    return Math.abs(u) <= halfLen && Math.abs(v) <= hitRadius;
  }

  /**
   * Updates spin phase, tilt clamping, and alignment state.
   * @param {number} dt
   */
  update(dt) {
    if (dt <= 0) {
      return;
    }

    this.tiltAngle = Math.max(
      this.minAngle,
      Math.min(this.maxAngle, this.tiltAngle + this.tiltVelocity * dt)
    );

    this.spinPhase = (this.spinPhase + this.angularVelocity * dt) % (Math.PI * 200);
    this._recomputeAlignment();
  }

  _recomputeAlignment() {
    const diff = Math.abs(this.tiltAngle - this.targetAngle);
    this.isAligned = diff <= this.alignmentTolerance;
  }

  /**
   * Renders the Archimedes screw barrel, ink-stroke helical blades, and bronze pivot hub.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} [options]
   * @param {boolean} [options.isSelected=false]
   * @param {boolean} [options.isHovered=false]
   */
  render(ctx, options = {}) {
    const isSelected = Boolean(options.isSelected);
    const isHovered = Boolean(options.isHovered);
    const { palette } = GameConfig;

    const halfLen = this.length * 0.5;
    const r = this.radius;
    const effectivePitch = Math.max(16, this.pitch * this.thermalPitchScale);

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tiltAngle);

    // Selection or hover halo
    if (isSelected || isHovered) {
      ctx.save();
      ctx.strokeStyle = isSelected ? palette.waterBlue : palette.antiqueBronze;
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.setLineDash(isSelected ? [] : [6, 4]);
      ctx.strokeRect(-halfLen - 8, -r - 8, this.length + 16, r * 2 + 16);
      ctx.restore();
    }

    // Translucent parchment/water casing cylinder
    ctx.fillStyle = 'rgba(244, 232, 207, 0.72)';
    ctx.fillRect(-halfLen, -r, this.length, r * 2);

    // Central bronze axle shaft
    ctx.fillStyle = palette.antiqueBronze;
    ctx.fillRect(-halfLen - 6, -4, this.length + 12, 8);
    ctx.strokeStyle = palette.inkBlack;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-halfLen - 6, -4, this.length + 12, 8);

    // Clip helical blades inside barrel
    ctx.save();
    ctx.beginPath();
    ctx.rect(-halfLen, -r + 2, this.length, r * 2 - 4);
    ctx.clip();

    // Ink-stroke helical spiral wave representing the Archimedes auger
    const turns = this.length / effectivePitch;
    const totalTheta = turns * Math.PI * 2;
    const steps = Math.max(48, Math.round(this.length / 3));

    ctx.strokeStyle = palette.inkBlack;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = -halfLen + t * this.length;
      const y = Math.sin(t * totalTheta - this.spinPhase * this.liftSpinSign) * (r - 5);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Secondary water-blue highlight ridge
    ctx.strokeStyle = palette.waterBlue;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = -halfLen + t * this.length;
      const y = Math.sin(t * totalTheta - this.spinPhase * this.liftSpinSign + 0.5) * (r - 7);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.restore();

    // Outer casing rails
    ctx.strokeStyle = this.isAligned ? palette.inkBlack : palette.mutedBrown;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-halfLen, -r);
    ctx.lineTo(halfLen, -r);
    ctx.moveTo(-halfLen, r);
    ctx.lineTo(halfLen, r);
    ctx.stroke();

    // Intake & discharge bronze collars
    ctx.fillStyle = palette.antiqueBronze;
    ctx.fillRect(-halfLen - 4, -r - 2, 8, r * 2 + 4);
    ctx.fillRect(halfLen - 4, -r - 2, 8, r * 2 + 4);

    // Central pivot hub
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? palette.waterBlue : palette.antiqueBronze;
    ctx.fill();
    ctx.strokeStyle = palette.inkBlack;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}
