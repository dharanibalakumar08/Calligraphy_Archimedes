/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Rotation-Driven Physics Engine — Milestone 09
 *
 * Drives angular acceleration, damping, pivot tilt alignment, and
 * rotation-coupled Archimedes lift physics.
 */

import { GameConfig } from '../config/GameConfig.js';

export class PhysicsEngine {
  /**
   * @param {Object} [options]
   * @param {number} [options.gravity]
   * @param {number} [options.subStepCount]
   */
  constructor(options = {}) {
    this.gravity = options.gravity ?? GameConfig.physics.gravity;
    this.subStepCount = options.subStepCount ?? GameConfig.physics.subStepCount;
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
   * Advances all screws and physics-coupled simulation entities for one frame.
   * @param {Object} world
   * @param {Array<import('../entities/ArchimedesScrew.js').ArchimedesScrew>} world.screws
   * @param {import('./InputManager.js').InputManager} [world.input]
   * @param {number} dt
   */
  step(world, dt) {
    if (!world || dt <= 0) {
      return;
    }

    const subSteps = Math.max(1, this.subStepCount);
    const subDt = dt / subSteps;

    for (let i = 0; i < subSteps; i += 1) {
      if (world.screws) {
        this.applyScrewControls(world.screws, world.input, subDt);
        for (const screw of world.screws) {
          screw.update(subDt);
        }
      }
    }
  }
}
