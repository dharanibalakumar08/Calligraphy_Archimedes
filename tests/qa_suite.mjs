/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Comprehensive Campaign & Systems QA Suite — Milestone 29
 */

import { GameConfig } from '../js/config/GameConfig.js';
import { GameState, GAME_STATES } from '../js/systems/GameState.js';
import { PhysicsEngine } from '../js/systems/PhysicsEngine.js';
import { CollisionSystem } from '../js/systems/CollisionSystem.js';
import { AudioManager } from '../js/systems/AudioManager.js';
import { EffectsManager } from '../js/systems/EffectsManager.js';
import { TemperatureSystem } from '../js/environment/TemperatureSystem.js';
import { ParchmentStudio } from '../js/environment/ParchmentStudio.js';
import { EnvironmentAnimator } from '../js/environment/EnvironmentAnimator.js';
import { LevelManager } from '../js/levels/LevelManager.js';
import { Level0 } from '../js/levels/Level0.js';
import { Level1 } from '../js/levels/Level1.js';
import { Level2 } from '../js/levels/Level2.js';
import { Level3 } from '../js/levels/Level3.js';
import { Level4 } from '../js/levels/Level4.js';
import { IntroSequence } from '../js/systems/IntroSequence.js';
import { ProfileManager } from '../js/systems/ProfileManager.js';
import { SaveManager } from '../js/systems/SaveManager.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`QA Assertion Failed: ${message}`);
  }
}

function runLevelBot(levelDef, maxSteps = 3600) {
  const lm = new LevelManager({ levelDefinitions: [Level0, Level1, Level2, Level3, Level4] });
  const lvl = lm.loadLevel(levelDef.index);
  const temp = new TemperatureSystem(lvl.temperatureConfig);
  const physics = new PhysicsEngine();

  let activeIdx = 0;
  const mockInput = {
    get selectedId() {
      return lvl.screws[activeIdx].id;
    },
    getRotationDirection: () => {
      const screw = lvl.screws[activeIdx];
      const hazard = lvl.hazards[activeIdx];
      if (hazard && lvl.index >= 3) {
        const chY = lvl.index === 3
          ? (activeIdx === 0 ? 400 : 242)
          : (activeIdx === 0 ? 440 : activeIdx === 1 ? 310 : 180);
        const nearExit = lvl.parcels.some((p) => p.activeScrewId === screw.id && p.screwT > 0.72);
        if (nearExit && Math.abs(hazard.y - chY) < 42) {
          return 0;
        }
      }
      return screw.liftSpinSign;
    },
    isKeyDown: (code) => {
      const s = lvl.screws[activeIdx];
      const diff = s.targetAngle - s.tiltAngle;
      if (Math.abs(diff) <= 0.03) return false;
      return diff < 0 ? code === 'KeyW' : code === 'KeyS';
    }
  };

  for (let i = 0; i < maxSteps; i += 1) {
    temp.update(0.02);
    lm.updateSpawner(0.02);

    if (lvl.screws.length === 2) {
      const need2 = lvl.parcels.some((p) => p.isActive && p.x > 600 && p.x < 845);
      const need1 = lvl.parcels.some((p) => p.isActive && p.x >= 280 && p.x <= 485);
      activeIdx = need2 ? 1 : (need1 ? 0 : (i % 40 < 20 ? 0 : 1));
    } else if (lvl.screws.length === 3) {
      const need3 = lvl.parcels.some((p) => p.isActive && p.x > 820 && p.x < 1005);
      const need2 = lvl.parcels.some((p) => p.isActive && p.x > 530 && p.x < 715);
      const need1 = lvl.parcels.some((p) => p.isActive && p.x >= 230 && p.x <= 420);
      activeIdx = need3 ? 2 : (need2 ? 1 : (need1 ? 0 : (i % 3)));
    }

    physics.step({ ...lvl, temperature: temp, input: mockInput }, 0.02);
    if (lm.getObjectiveStatus().isComplete) {
      return lm.getObjectiveStatus();
    }
  }

  return lm.getObjectiveStatus();
}

// 1. Verify Config & Systems
assert(GameConfig.meta.gameId === 'G1522', 'Game ID must be G1522');
assert(GameConfig.meta.totalLevels === 5, 'Campaign must have 5 levels');

const gs = new GameState();
gs.transition(GAME_STATES.MENU);
gs.transition(GAME_STATES.PLAYING, { levelIndex: 1 });
gs.togglePause();
assert(gs.current === GAME_STATES.PAUSED, 'Pause works');
gs.togglePause();
assert(gs.current === GAME_STATES.PLAYING, 'Resume works');

const audio = new AudioManager();
audio.setMuted(true);
assert(audio.effectiveGain === 0, 'Audio mute works');

const fx = new EffectsManager();
fx.spawnDeliveryEffect(100, 100);
fx.update(0.2);
fx.clear();

const studio = new ParchmentStudio();
const anim = new EnvironmentAnimator();
anim.update(0.1, 0.5);
assert(studio.width === 1280 && studio.height === 720, 'Studio logical size 1280x720');

const collisions = new CollisionSystem();
assert(collisions.circleIntersectsCircle(0, 0, 10, 15, 0, 10), 'Circle collision works');

// 2. Verify Enhanced Systems (Master Prompt 4)
const intro = new IntroSequence();
intro.reset();
assert(!intro.completed, 'Intro starts active');
intro.skip();
assert(intro.completed, 'Intro skip completes sequence');

const profile = new ProfileManager();
profile.recordParcelDelivered();
profile.recordParcelDelivered();
profile.recordParcelDelivered();
profile.recordLevelCompletion(1, 12.5);
assert(profile.totalParcelsDelivered === 3, 'Profile records water delivered');
assert(profile.bestTimes[1] === 12.5, 'Profile records best level time');

const store = new Map();
const mockStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
const saveMgr = new SaveManager(mockStorage);
const validated = saveMgr.validateSaveData({
  version: 1,
  savedAt: '2026-12-10T00:00:00Z',
  campaign: { unlockedMaxIndex: 2, completedLevels: [1] },
  profile: { bestTimes: { 1: 12.5 } }
});
assert(validated && validated.campaign.unlockedMaxIndex === 2, 'SaveManager validates campaign progress');

// 3. Verify all 5 levels end-to-end
for (const def of [Level0, Level1, Level2, Level3, Level4]) {
  const result = runLevelBot(def);
  assert(result.isComplete, `${def.name} failed QA completion (delivered=${result.delivered}/${result.required})`);
  console.log(`[PASS] ${def.name}: ${result.delivered}/${result.required} delivered`);
}

console.log('ALL QA SUITE CHECKS PASSED.');
