/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Ambient Temperature Cycle System — Milestone 11
 *
 * Tracks smooth delta-time-driven ambient temperature oscillations between
 * contraction and expansion phases, providing phase states and HUD telemetry.
 */

import { GameConfig } from '../config/GameConfig.js';

export const TEMPERATURE_PHASES = Object.freeze({
  CONTRACTION: 'CONTRACTION',
  NEUTRAL: 'NEUTRAL',
  EXPANSION: 'EXPANSION'
});

export class TemperatureSystem {
  /**
   * @param {Object} [options]
   * @param {number} [options.cycleDuration] - Full cycle duration in seconds
   * @param {number} [options.initialPhaseOffset=0] - Initial cycle phase in radians
   * @param {boolean} [options.enabled=true]
   */
  constructor(options = {}) {
    const cfg = GameConfig.temperature;
    this.cycleDuration = options.cycleDuration ?? cfg.defaultCycleDuration;
    this.initialPhaseOffset = options.initialPhaseOffset ?? 0;
    this.enabled = options.enabled ?? true;

    this._elapsed = 0;
    this._value = cfg.neutralValue; // -1 (contraction) to +1 (expansion)
    this._phase = TEMPERATURE_PHASES.NEUTRAL;

    this._recomputeState();
  }

  /** @returns {number} Normalized temperature in [-1, 1] */
  get value() {
    return this._value;
  }

  /** @returns {string} One of TEMPERATURE_PHASES */
  get phase() {
    return this._phase;
  }

  /** @returns {number} Elapsed cycle time in seconds */
  get elapsed() {
    return this._elapsed;
  }

  /**
   * Configures cycle parameters and resets to initial phase.
   * @param {Object} [config]
   */
  configure(config = {}) {
    if (typeof config.cycleDuration === 'number' && config.cycleDuration > 0) {
      this.cycleDuration = config.cycleDuration;
    }
    if (typeof config.initialPhaseOffset === 'number') {
      this.initialPhaseOffset = config.initialPhaseOffset;
    }
    if (typeof config.enabled === 'boolean') {
      this.enabled = config.enabled;
    }
    this.reset();
  }

  /**
   * Resets the temperature cycle to its starting state.
   */
  reset() {
    this._elapsed = 0;
    this._recomputeState();
  }

  /**
   * Advances the temperature cycle by delta time (seconds).
   * @param {number} dt
   */
  update(dt) {
    if (!this.enabled || dt <= 0) {
      return;
    }
    this._elapsed += dt;
    this._recomputeState();
  }

  _recomputeState() {
    if (!this.enabled) {
      this._value = 0;
      this._phase = TEMPERATURE_PHASES.NEUTRAL;
      return;
    }

    const cfg = GameConfig.temperature;
    const period = Math.max(1, this.cycleDuration);
    const omega = (Math.PI * 2) / period;
    this._value = Math.sin(this._elapsed * omega + this.initialPhaseOffset);

    if (this._value >= cfg.expansionThreshold) {
      this._phase = TEMPERATURE_PHASES.EXPANSION;
    } else if (this._value <= cfg.contractionThreshold) {
      this._phase = TEMPERATURE_PHASES.CONTRACTION;
    } else {
      this._phase = TEMPERATURE_PHASES.NEUTRAL;
    }
  }

  /**
   * Returns structured display data for the studio HUD and thermal visualizers.
   * @returns {{ value: number, phase: string, label: string, celsius: number, normalizedCycle: number }}
   */
  getDisplayData() {
    const celsius = Math.round(25 + this._value * 13);
    const period = Math.max(1, this.cycleDuration);
    const normalizedCycle = (this._elapsed % period) / period;

    let label = 'Balanced';
    if (this._phase === TEMPERATURE_PHASES.EXPANSION) {
      label = 'Thermal Expansion';
    } else if (this._phase === TEMPERATURE_PHASES.CONTRACTION) {
      label = 'Thermal Contraction';
    }

    return {
      value: this._value,
      phase: this._phase,
      label,
      celsius,
      normalizedCycle
    };
  }
}
