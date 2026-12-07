/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Rotation-Driven Physics Engine — Milestone 09
 *
 * Drives angular acceleration, damping, pivot tilt alignment, and
 * rotation-coupled Archimedes lift physics.
 */

import { GameConfig } from '../config/GameConfig.js';
import { PARCEL_STATES } from '../entities/WaterParcel.js';
import { CollisionSystem } from './CollisionSystem.js';

export class PhysicsEngine {
  /**
   * @param {Object} [options]
   * @param {number} [options.gravity]
   * @param {number} [options.subStepCount]
   */
  constructor(options = {}) {
    this.gravity = options.gravity ?? GameConfig.physics.gravity;
    this.subStepCount = options.subStepCount ?? GameConfig.physics.subStepCount;
    this.collisions = options.collisionSystem ?? new CollisionSystem();
  }

  /**
   * Applies player rotation and tilt controls to the currently selected screw,
   * and damps unselected screws smoothly to rest.
   * @param {Array<import('../entities/ArchimedesScrew.js').ArchimedesScrew>} screws
   * @param {import('./InputManager.js').InputManager} input
   * @param {number} dt
   */
  applyScrewControls(screws, input, dt) {
    if (!Array.isArray(screws) || dt <= 0) {
      return;
    }

    const cfg = GameConfig.screw;
    const selectedId = input ? input.selectedId : null;
    const spinInput = input ? input.getRotationDirection() : 0;

    let tiltInput = 0;
    if (input) {
      if (input.isKeyDown('ArrowUp') || input.isKeyDown('KeyW')) tiltInput -= 1;
      if (input.isKeyDown('ArrowDown') || input.isKeyDown('KeyS')) tiltInput += 1;
    }

    for (const screw of screws) {
      const isSelected = screw.id === selectedId;
      const effectiveMaxSpin = screw.maxAngularSpeed * screw.thermalSpeedScale;

      if (isSelected && spinInput !== 0) {
        screw.angularVelocity += spinInput * cfg.angularAcceleration * dt;
        screw.angularVelocity = Math.max(
          -effectiveMaxSpin,
          Math.min(effectiveMaxSpin, screw.angularVelocity)
        );
      } else {
        // Exponential angular damping when idle or unselected
        const dampFactor = Math.exp(-cfg.angularDamping * dt);
        screw.angularVelocity *= dampFactor;
        if (Math.abs(screw.angularVelocity) < 0.02) {
          screw.angularVelocity = 0;
        }
      }

      if (isSelected && tiltInput !== 0) {
        screw.tiltVelocity = tiltInput * cfg.tiltSpeed;
      } else {
        screw.tiltVelocity = 0;
      }
    }
  }

  /**
   * Computes alignment quality in [0, 1] for a screw relative to its target inclination.
   * Returns 0 if outside alignment tolerance.
   * @param {import('../entities/ArchimedesScrew.js').ArchimedesScrew} screw
   * @returns {number}
   */
  getAlignmentFactor(screw) {
    const diff = Math.abs(screw.tiltAngle - screw.targetAngle);
    if (diff > screw.alignmentTolerance) {
      return 0;
    }
    if (screw.alignmentTolerance <= 0) {
      return 1;
    }
    return Math.max(0.25, 1 - (diff / screw.alignmentTolerance) * 0.75);
  }

  /**
   * Computes the axial water lift speed (px/s along screw from intake->discharge)
   * produced by the screw's current angularVelocity and alignment.
   * @param {import('../entities/ArchimedesScrew.js').ArchimedesScrew} screw
   * @returns {number}
   */
  computeScrewLiftSpeed(screw) {
    const directionalSpin = screw.angularVelocity * screw.liftSpinSign;
    if (Math.abs(directionalSpin) < 0.05) {
      return 0;
    }

    const alignmentFactor = this.getAlignmentFactor(screw);
    if (alignmentFactor <= 0) {
      // Misaligned screw cannot lift water upward; water slides back down
      return -GameConfig.waterParcel.baseFlowSpeed * 0.5;
    }

    return (
      directionalSpin *
      GameConfig.waterParcel.liftSpeedScale *
      alignmentFactor *
      screw.thermalPitchScale
    );
  }

  /**
   * Projects a point onto a channel segment and returns distance and normalized t.
   * @param {number} px
   * @param {number} py
   * @param {Object} ch
   * @returns {{ dist: number, t: number, projX: number, projY: number, ux: number, uy: number }}
   */
  _projectOntoChannel(px, py, ch) {
    const dx = ch.x2 - ch.x1;
    const dy = ch.y2 - ch.y1;
    const lenSq = dx * dx + dy * dy || 1;
    const len = Math.sqrt(lenSq);
    const tRaw = ((px - ch.x1) * dx + (py - ch.y1) * dy) / lenSq;
    const t = Math.max(0, Math.min(1, tRaw));
    const projX = ch.x1 + dx * t;
    const projY = ch.y1 + dy * t;
    return {
      dist: Math.hypot(px - projX, py - projY),
      t,
      projX,
      projY,
      ux: dx / len,
      uy: dy / len
    };
  }

  /**
   * Simulates water parcel movement across channels, Archimedes screws,
   * freefall gravity, and upper cistern delivery.
   * @param {Object} world
   * @param {number} dt
   */
  _updateParcels(world, dt) {
    const parcels = world.parcels;
    if (!Array.isArray(parcels) || parcels.length === 0) {
      return;
    }

    const screws = world.screws ?? [];
    const channels = world.channels ?? [];
    const cisterns = world.cisterns ?? [];
    const parcelCfg = GameConfig.waterParcel;
    const maxY = GameConfig.canvas.logicalHeight + 40;

    for (const parcel of parcels) {
      parcel.updateVisuals(dt);
      if (!parcel.isActive) {
        continue;
      }

      // 1. Check upper cistern delivery first
      let delivered = false;
      for (const cistern of cisterns) {
        if (cistern.type !== 'target') continue;
        if (
          parcel.x >= cistern.x &&
          parcel.x <= cistern.x + cistern.width &&
          parcel.y >= cistern.y &&
          parcel.y <= cistern.y + cistern.height
        ) {
          if ((cistern.filled ?? 0) < (cistern.capacity ?? 1)) {
            cistern.filled = (cistern.filled ?? 0) + 1;
            parcel.markDelivered();
            if (typeof world.onParcelDelivered === 'function') {
              world.onParcelDelivered(parcel, cistern);
            }
            delivered = true;
            break;
          }
        }
      }
      if (delivered) continue;

      // 2. If inside an Archimedes screw, advance along screw axis based on rotation
      if (parcel.state === PARCEL_STATES.IN_SCREW) {
        const screw = screws.find((s) => s.id === parcel.activeScrewId);
        if (!screw) {
          parcel.state = PARCEL_STATES.FREEFALL;
          parcel.activeScrewId = null;
          continue;
        }

        const liftSpeed = this.computeScrewLiftSpeed(screw);
        parcel.screwT += (liftSpeed * dt) / Math.max(1, screw.length);

        if (parcel.screwT >= 1) {
          const exit = screw.getDischargePoint();
          parcel.x = exit.x;
          parcel.y = exit.y;
          parcel.vx = Math.cos(screw.tiltAngle) * parcelCfg.baseFlowSpeed;
          parcel.vy = Math.sin(screw.tiltAngle) * parcelCfg.baseFlowSpeed;
          parcel.state = PARCEL_STATES.FLOWING;
          parcel.activeScrewId = null;
          parcel.screwT = 0;
        } else if (parcel.screwT < 0) {
          const intake = screw.getIntakePoint();
          parcel.x = intake.x;
          parcel.y = intake.y + 4;
          parcel.vx = 0;
          parcel.vy = 20;
          parcel.state = PARCEL_STATES.FREEFALL;
          parcel.activeScrewId = null;
          parcel.screwT = 0;
        } else {
          const pos = screw.getPointAlongAxis(parcel.screwT);
          parcel.x = pos.x;
          parcel.y = pos.y;
        }
        continue;
      }

      // 3. Check capture by an aligned, forward-spinning screw intake
      let captured = false;
      for (const screw of screws) {
        const liftSpeed = this.computeScrewLiftSpeed(screw);
        if (liftSpeed <= 0) continue;

        const local = screw.worldToLocal(parcel.x, parcel.y);
        if (local.t >= -0.08 && local.t <= 0.35 && Math.abs(local.v) <= screw.radius + parcel.radius) {
          parcel.state = PARCEL_STATES.IN_SCREW;
          parcel.activeScrewId = screw.id;
          parcel.screwT = Math.max(0.02, local.t);
          parcel.spillTimer = 0;
          captured = true;
          break;
        }
      }
      if (captured) continue;

      // 4. Check channel guidance
      let onChannel = null;
      let bestDist = Infinity;
      for (const ch of channels) {
        const proj = this._projectOntoChannel(parcel.x, parcel.y, ch);
        const halfW = (ch.width ?? 22) * 0.65 + parcel.radius * 0.4;
        if (proj.dist <= halfW && proj.t < 0.99 && proj.dist < bestDist) {
          bestDist = proj.dist;
          onChannel = proj;
        }
      }

      if (onChannel) {
        parcel.state = PARCEL_STATES.FLOWING;
        parcel.spillTimer = 0;
        // Gently center onto channel and advance along channel direction
        parcel.x += (onChannel.projX - parcel.x) * Math.min(1, 10 * dt);
        parcel.y += (onChannel.projY - parcel.y) * Math.min(1, 10 * dt);
        parcel.vx = onChannel.ux * parcelCfg.baseFlowSpeed;
        parcel.vy = onChannel.uy * parcelCfg.baseFlowSpeed;
        parcel.x += parcel.vx * dt;
        parcel.y += parcel.vy * dt;
      } else {
        // 5. Freefall under gravity
        parcel.state = PARCEL_STATES.FREEFALL;
        parcel.spillTimer += dt;
        parcel.vy = Math.min(parcelCfg.maxSpeed, parcel.vy + this.gravity * dt);
        parcel.x += parcel.vx * dt;
        parcel.y += parcel.vy * dt;

        if (parcel.y > maxY || parcel.spillTimer >= parcelCfg.spillTimeoutSeconds) {
          parcel.markLost();
          if (typeof world.onParcelLost === 'function') {
            world.onParcelLost(parcel);
          }
        }
      }
    }
  }

  /**
   * Advances all screws and physics-coupled simulation entities for one frame.
   * @param {Object} world
   * @param {Array<import('../entities/ArchimedesScrew.js').ArchimedesScrew>} world.screws
   * @param {Array<import('../entities/WaterParcel.js').WaterParcel>} [world.parcels]
   * @param {Array<Object>} [world.channels]
   * @param {Array<Object>} [world.cisterns]
   * @param {import('./InputManager.js').InputManager} [world.input]
   * @param {number} dt
   */
  step(world, dt) {
    if (!world || dt <= 0) {
      return;
    }

    const subSteps = Math.max(1, this.subStepCount);
    const subDt = dt / subSteps;

    const tempValue = world.temperature ? world.temperature.value : 0;

    for (let i = 0; i < subSteps; i += 1) {
      if (world.screws) {
        for (const screw of world.screws) {
          if (typeof screw.applyTemperature === 'function') {
            screw.applyTemperature(tempValue);
          }
        }
        this.applyScrewControls(world.screws, world.input, subDt);
        for (const screw of world.screws) {
          screw.update(subDt);
        }
      }
      if (world.hazards) {
        for (const hazard of world.hazards) {
          hazard.update(subDt);
        }
      }
      this._updateParcels(world, subDt);
      if (world.hazards && world.hazards.length > 0) {
        this.collisions.resolveHazards(world);
      }
    }
  }
}
