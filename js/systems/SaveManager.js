/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Persistent Campaign Save & Resume System — Milestone 37
 *
 * Manages versioned localStorage persistence for campaign unlocks,
 * completed levels, player profile stats, and studio settings, with
 * safe validation against missing or corrupted data.
 */

const STORAGE_KEY = 'calligraphy_archimedes_g1522_save_v1';
const SAVE_VERSION = 1;

export class SaveManager {
  /**
   * @param {Storage|null} [storage]
   */
  constructor(storage = null) {
    if (storage) {
      this._storage = storage;
    } else if (typeof window !== 'undefined' && window.localStorage) {
      this._storage = window.localStorage;
    } else {
      this._storage = null;
    }
  }

  /**
   * Sanitizes and validates raw parsed save data so impossible states cannot load.
   * @param {unknown} raw
   * @returns {Object|null}
   */
  validateSaveData(raw) {
    if (!raw || typeof raw !== 'object' || raw.version !== SAVE_VERSION) {
      return null;
    }

    const completedLevels = Array.isArray(raw.campaign?.completedLevels)
      ? raw.campaign.completedLevels.filter((n) => Number.isInteger(n) && n >= 0 && n <= 4)
      : [];

    const maxCompletedMain = completedLevels.reduce((max, n) => (n >= 1 && n < 4 ? Math.max(max, n) : max), 0);
    const rawUnlock = Number.isInteger(raw.campaign?.unlockedMaxIndex) ? raw.campaign.unlockedMaxIndex : 1;
    const unlockedMaxIndex = Math.max(1, Math.min(4, Math.max(rawUnlock, maxCompletedMain + 1)));

    const bestTimes = {};
    if (raw.profile?.bestTimes && typeof raw.profile.bestTimes === 'object') {
      for (const [k, v] of Object.entries(raw.profile.bestTimes)) {
        const idx = Number(k);
        if (Number.isInteger(idx) && idx >= 0 && idx <= 4 && typeof v === 'number' && v > 0) {
          bestTimes[idx] = Number(v.toFixed(1));
        }
      }
    }

    return {
      version: SAVE_VERSION,
      savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : '',
      campaign: {
        unlockedMaxIndex,
        completedLevels: Array.from(new Set(completedLevels)).sort((a, b) => a - b)
      },
      profile: {
        displayName: typeof raw.profile?.displayName === 'string' ? raw.profile.displayName : 'Studio Apprentice',
        trainingCompleted: Boolean(raw.profile?.trainingCompleted || completedLevels.includes(0)),
        totalParcelsDelivered: Math.max(0, Number(raw.profile?.totalParcelsDelivered) || 0),
        bestTimes
      },
      settings: {
        muted: Boolean(raw.settings?.muted),
        masterVolume: Math.max(0, Math.min(1, Number(raw.settings?.masterVolume ?? 0.7))),
        effectsVolume: Math.max(0, Math.min(1, Number(raw.settings?.effectsVolume ?? 0.8))),
        reducedMotion: Boolean(raw.settings?.reducedMotion),
        showGrid: raw.settings?.showGrid !== false
      }
    };
  }

  /**
   * Loads and validates saved game state. Returns null if absent or corrupted.
   * @returns {Object|null}
   */
  load() {
    if (!this._storage) return null;
    try {
      const json = this._storage.getItem(STORAGE_KEY);
      if (!json) return null;
      const parsed = JSON.parse(json);
      return this.validateSaveData(parsed);
    } catch {
      return null;
    }
  }

  /**
   * Serializes and saves the current campaign, profile, and settings state.
   * @param {Object} payload
   * @returns {boolean}
   */
  save(payload) {
    if (!this._storage || !payload) return false;
    try {
      const clean = this.validateSaveData({
        version: SAVE_VERSION,
        savedAt: new Date().toISOString(),
        ...payload
      });
      if (!clean) return false;
      this._storage.setItem(STORAGE_KEY, JSON.stringify(clean));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Clears saved campaign data from local storage.
   */
  clear() {
    if (!this._storage) return;
    try {
      this._storage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }
}
