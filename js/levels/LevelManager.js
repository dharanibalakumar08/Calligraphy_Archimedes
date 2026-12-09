/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Level Management Framework — Milestone 15
 *
 * Manages level registration, loading, resetting, transitions,
 * objective tracking, and campaign unlock state for Levels 0–4.
 */

import { ArchimedesScrew } from '../entities/ArchimedesScrew.js';
import { InkHazard } from '../entities/InkHazard.js';
import { WaterParcel } from '../entities/WaterParcel.js';

export const LEVEL_CATALOG = Object.freeze([
  {
    index: 0,
    id: 'level-0',
    name: 'Level 0 — Training Studio',
    difficulty: 'Onboarding',
    isTutorial: true,
    summary: 'Interactive onboarding: screw selection, CW/CCW spin, alignment, and delivery.'
  },
  {
    index: 1,
    id: 'level-1',
    name: 'Level 1 — The First Lift',
    difficulty: 'Apprentice',
    isTutorial: false,
    summary: 'Controlled studio: align the primary auger and lift 3 parcels into the cistern.'
  },
  {
    index: 2,
    id: 'level-2',
    name: 'Level 2 — Thermal Expansion',
    difficulty: 'Journeyman',
    isTutorial: false,
    summary: 'Two-stage CW/CCW relay under cycling thermal expansion and contraction.'
  },
  {
    index: 3,
    id: 'level-3',
    name: 'Level 3 — The Blotting Chamber',
    difficulty: 'Artisan',
    isTutorial: false,
    summary: 'Time lifts past oscillating blotting ink spills while compensating for thermal drift.'
  },
  {
    index: 4,
    id: 'level-4',
    name: 'Level 4 — The Grand Cistern',
    difficulty: 'Master',
    isTutorial: false,
    summary: '3-stage finale combining alternating augers, rapid thermal cycles, and 3 ink hazards.'
  }
]);

export class LevelManager {
  /**
   * @param {Object} [options]
   * @param {Array<Object>} [options.levelDefinitions]
   */
  constructor(options = {}) {
    this._definitions = new Map();
    this._currentIndex = 0;
    this._activeLevel = null;
    this._unlockedMaxIndex = 1; // Level 0 (Training) and Level 1 accessible initially
    this._completedLevels = new Set();

    if (Array.isArray(options.levelDefinitions)) {
      for (const def of options.levelDefinitions) {
        this.registerLevel(def);
      }
    }
  }

  /**
   * Registers a level configuration object.
   * @param {Object} definition
   */
  registerLevel(definition) {
    if (!definition || typeof definition.index !== 'number') {
      throw new Error('Level definition must include a numeric index.');
    }
    this._definitions.set(definition.index, definition);
  }

  /** @returns {number} */
  get currentIndex() {
    return this._currentIndex;
  }

  /** @returns {Object|null} */
  get activeLevel() {
    return this._activeLevel;
  }

  /** @returns {number} */
  get unlockedMaxIndex() {
    return this._unlockedMaxIndex;
  }

  /**
   * Checks whether a level index is registered.
   * @param {number} index
   * @returns {boolean}
   */
  hasLevel(index) {
    return this._definitions.has(index);
  }

  /**
   * Checks whether a level is unlocked in the campaign.
   * @param {number} index
   * @returns {boolean}
   */
  isLevelUnlocked(index) {
    return index <= this._unlockedMaxIndex;
  }

  /**
   * Checks whether a level has been completed.
   * @param {number} index
   * @returns {boolean}
   */
  isLevelCompleted(index) {
    return this._completedLevels.has(index);
  }

  /**
   * Instantiates and returns the runtime state for the requested level index.
   * @param {number} index
   * @returns {Object}
   */
  loadLevel(index) {
    const def = this._definitions.get(index);
    if (!def) {
      throw new Error(`Level ${index} is not registered.`);
    }

    this._currentIndex = index;

    const screws = (def.screws ?? []).map((cfg) => new ArchimedesScrew(cfg));
    const hazards = (def.hazards ?? []).map((cfg) => new InkHazard(cfg));
    const channels = (def.channels ?? []).map((ch) => ({ ...ch, isObstructed: false }));
    const cisterns = (def.cisterns ?? []).map((c) => ({
      ...c,
      filled: c.type === 'source' ? (c.capacity ?? 0) : 0
    }));
    const mounts = (def.mounts ?? []).map((m) => ({ ...m }));

    const spawner = {
      x: def.spawner?.x ?? 215,
      y: def.spawner?.y ?? 514,
      interval: def.spawner?.interval ?? 1.8,
      totalSupply: def.spawner?.totalSupply ?? 5,
      spawnedCount: 0,
      cooldown: def.spawner?.initialDelay ?? 0.35
    };

    const targetCisterns = cisterns.filter((c) => c.type === 'target');
    const requiredDeliveries =
      def.objective?.requiredDeliveries ??
      targetCisterns.reduce((sum, c) => sum + (c.capacity ?? 1), 0);

    this._activeLevel = {
      index: def.index,
      id: def.id ?? `level-${def.index}`,
      name: def.name ?? LEVEL_CATALOG[def.index]?.name ?? `Level ${def.index}`,
      difficulty: def.difficulty ?? LEVEL_CATALOG[def.index]?.difficulty ?? 'Standard',
      objectiveText: def.objective?.description ?? `Deliver ${requiredDeliveries} water parcels to the Upper Cistern`,
      requiredDeliveries,
      isTutorial: Boolean(def.isTutorial),
      temperatureConfig: {
        enabled: Boolean(def.temperature?.enabled),
        cycleDuration: def.temperature?.cycleDuration ?? 18,
        initialPhaseOffset: def.temperature?.initialPhaseOffset ?? 0
      },
      screws,
      hazards,
      channels,
      cisterns,
      mounts,
      parcels: [],
      spawner,
      lostCount: 0,
      deliveredCount: 0,
      resultLocked: false
    };

    return this._activeLevel;
  }

  /**
   * Resets the currently loaded level to its initial configuration.
   * @returns {Object}
   */
  resetCurrentLevel() {
    if (this._activeLevel && Array.isArray(this._activeLevel.hazards)) {
      for (const hazard of this._activeLevel.hazards) {
        if (typeof hazard.reset === 'function') {
          hazard.reset();
        }
      }
    }
    return this.loadLevel(this._currentIndex);
  }

  /**
   * Spawns a new water parcel if supply remains and cooldown has elapsed.
   * @param {number} dt
   * @returns {WaterParcel|null}
   */
  updateSpawner(dt) {
    if (!this._activeLevel || dt <= 0) {
      return null;
    }

    const { spawner, parcels, cisterns } = this._activeLevel;
    if (spawner.spawnedCount >= spawner.totalSupply) {
      return null;
    }

    spawner.cooldown -= dt;
    if (spawner.cooldown > 0) {
      return null;
    }

    spawner.spawnedCount += 1;
    spawner.cooldown = spawner.interval;

    const parcel = new WaterParcel({
      id: `lvl${this._activeLevel.index}-p${spawner.spawnedCount}`,
      x: spawner.x,
      y: spawner.y
    });
    parcels.push(parcel);

    const source = cisterns.find((c) => c.type === 'source');
    if (source && source.filled > 0) {
      source.filled -= 1;
    }

    return parcel;
  }

  /**
   * Computes live objective progress and win/fail status from actual level entities.
   * @returns {Object}
   */
  getObjectiveStatus() {
    if (!this._activeLevel) {
      return {
        delivered: 0,
        required: 0,
        remainingSupply: 0,
        activeParcels: 0,
        lostParcels: 0,
        isComplete: false,
        isFailed: false
      };
    }

    const lvl = this._activeLevel;
    const delivered = lvl.cisterns
      .filter((c) => c.type === 'target')
      .reduce((sum, c) => sum + (c.filled ?? 0), 0);

    lvl.deliveredCount = delivered;

    const remainingSupply = Math.max(0, lvl.spawner.totalSupply - lvl.spawner.spawnedCount);
    const activeParcels = lvl.parcels.filter((p) => p.isActive).length;
    const lostParcels = lvl.parcels.filter((p) => p.state === 'LOST').length;
    lvl.lostCount = lostParcels;

    const isComplete = delivered >= lvl.requiredDeliveries;
    const maxPossible = delivered + remainingSupply + activeParcels;
    const isFailed = !isComplete && maxPossible < lvl.requiredDeliveries;

    return {
      delivered,
      required: lvl.requiredDeliveries,
      remainingSupply,
      activeParcels,
      lostParcels,
      isComplete,
      isFailed
    };
  }

  /**
   * Marks the current level as completed and unlocks the next level if available.
   */
  markCurrentLevelComplete() {
    if (!this._activeLevel) return;
    this._completedLevels.add(this._currentIndex);
    if (this._currentIndex >= 1 && this._currentIndex + 1 < LEVEL_CATALOG.length) {
      this._unlockedMaxIndex = Math.max(this._unlockedMaxIndex, this._currentIndex + 1);
    }
  }

  /**
   * Returns true when all main campaign levels (Levels 1–4) are completed.
   * @returns {boolean}
   */
  isCampaignComplete() {
    return [1, 2, 3, 4].every((idx) => this._completedLevels.has(idx));
  }

  /**
   * Exports persistent campaign progress.
   * @returns {{ unlockedMaxIndex: number, completedLevels: Array<number> }}
   */
  exportProgress() {
    return {
      unlockedMaxIndex: this._unlockedMaxIndex,
      completedLevels: Array.from(this._completedLevels).sort((a, b) => a - b)
    };
  }

  /**
   * Restores persistent campaign progress.
   * @param {{ unlockedMaxIndex?: number, completedLevels?: Array<number> }} data
   */
  importProgress(data) {
    if (!data || typeof data !== 'object') return;
    this._completedLevels = new Set(
      Array.isArray(data.completedLevels) ? data.completedLevels : []
    );
    this._unlockedMaxIndex = Math.max(1, Math.min(4, Number(data.unlockedMaxIndex) || 1));
  }

  /**
   * Resets campaign unlock and completion progress to initial defaults.
   */
  resetProgress() {
    this._completedLevels.clear();
    this._unlockedMaxIndex = 1;
  }

  /**
   * Returns true if a registered level follows the current level.
   * @returns {boolean}
   */
  hasNextLevel() {
    return this._definitions.has(this._currentIndex + 1);
  }

  /**
   * Loads the next registered level.
   * @returns {Object}
   */
  nextLevel() {
    return this.loadLevel(this._currentIndex + 1);
  }
}
