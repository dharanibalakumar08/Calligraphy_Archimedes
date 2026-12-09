/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Local Player Profile & Campaign Progress — Milestone 36
 *
 * Tracks authentic player statistics: display name, training completion,
 * completed campaign levels, total water parcels delivered, and best level times.
 */

const PRESET_NAMES = Object.freeze([
  'Studio Apprentice',
  'Bronze Artisan',
  'Scroll Engineer',
  'Master Hydrologist'
]);

export class ProfileManager {
  constructor() {
    this.displayName = PRESET_NAMES[0];
    this.trainingCompleted = false;
    this.totalParcelsDelivered = 0;
    this.bestTimes = {}; // { [levelIndex]: number (seconds) }
  }

  /**
   * Cycles through studio title names (no external account or personal info needed).
   */
  cycleDisplayName() {
    const idx = PRESET_NAMES.indexOf(this.displayName);
    this.displayName = PRESET_NAMES[(idx + 1) % PRESET_NAMES.length];
  }

  /**
   * Records a single real water parcel delivery.
   */
  recordParcelDelivered() {
    this.totalParcelsDelivered += 1;
  }

  /**
   * Records a real level completion and updates best time if faster.
   * @param {number} levelIndex
   * @param {number} elapsedSeconds
   */
  recordLevelCompletion(levelIndex, elapsedSeconds) {
    if (levelIndex === 0) {
      this.trainingCompleted = true;
    }
    if (typeof elapsedSeconds === 'number' && elapsedSeconds > 0) {
      const prev = this.bestTimes[levelIndex];
      if (typeof prev !== 'number' || elapsedSeconds < prev) {
        this.bestTimes[levelIndex] = Number(elapsedSeconds.toFixed(1));
      }
    }
  }

  /**
   * Resets all profile statistics to initial defaults.
   */
  reset() {
    this.displayName = PRESET_NAMES[0];
    this.trainingCompleted = false;
    this.totalParcelsDelivered = 0;
    this.bestTimes = {};
  }

  /**
   * Computes authentic summary statistics from ProfileManager and LevelManager.
   * @param {import('../levels/LevelManager.js').LevelManager} levelManager
   * @returns {Object}
   */
  getSummary(levelManager) {
    const completedMain = [1, 2, 3, 4].filter((i) => levelManager.isLevelCompleted(i)).length;
    const completionPct = Math.round((completedMain / 4) * 100);
    return {
      displayName: this.displayName,
      completedMain,
      totalMain: 4,
      completionPct,
      trainingCompleted: this.trainingCompleted || levelManager.isLevelCompleted(0),
      totalParcelsDelivered: this.totalParcelsDelivered,
      bestTimes: { ...this.bestTimes }
    };
  }
}
