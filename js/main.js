/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Application Entry Point — Milestone 18
 *
 * Integrates Renderer, GameState, InputManager, PhysicsEngine, ParchmentStudio,
 * EnvironmentAnimator, TemperatureSystem, LevelManager, and Level 1 & Level 2
 * with objective tracking and campaign progression.
 */

import { GameConfig } from './config/GameConfig.js';
import { Renderer } from './systems/Renderer.js';
import { GameState, GAME_STATES } from './systems/GameState.js';
import { InputManager } from './systems/InputManager.js';
import { PhysicsEngine } from './systems/PhysicsEngine.js';
import { ParchmentStudio } from './environment/ParchmentStudio.js';
import { EnvironmentAnimator } from './environment/EnvironmentAnimator.js';
import { TemperatureSystem, TEMPERATURE_PHASES } from './environment/TemperatureSystem.js';
import { LevelManager } from './levels/LevelManager.js';
import { MenuUI } from './systems/MenuUI.js';
import { HudUI } from './systems/HudUI.js';
import { AudioManager } from './systems/AudioManager.js';
import { EffectsManager } from './systems/EffectsManager.js';
import { IntroSequence } from './systems/IntroSequence.js';
import { ProfileManager } from './systems/ProfileManager.js';
import { SaveManager } from './systems/SaveManager.js';
import { Level0, TRAINING_STEPS } from './levels/Level0.js';
import { Level1 } from './levels/Level1.js';
import { Level2 } from './levels/Level2.js';
import { Level3 } from './levels/Level3.js';
import { Level4 } from './levels/Level4.js';

const GAME_META = GameConfig.meta;
const PALETTE = GameConfig.palette;

/**
 * Draws the rotating Archimedes spiral emblem.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx
 * @param {number} cy
 * @param {number} rotationPhase
 */
function renderSpiralEmblem(ctx, cx, cy, rotationPhase) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationPhase);
  ctx.strokeStyle = PALETTE.waterBlue;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let t = 0; t <= Math.PI * 4.5; t += 0.1) {
    const r = 4 + t * 3.4;
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a centered parchment modal panel for overlay states (Paused, Win, Lose).
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {string} heading
 * @param {string} subtext
 * @param {string} hint
 * @param {string} accentColor
 */
function renderStateOverlay(ctx, width, height, heading, subtext, hint, accentColor) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 25, 21, 0.45)';
  ctx.fillRect(0, 0, width, height);

  const boxW = 600;
  const boxH = 240;
  const boxX = (width - boxW) * 0.5;
  const boxY = (height - boxH) * 0.5;

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 1;
  ctx.strokeRect(boxX + 8, boxY + 8, boxW - 16, boxH - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 34px Georgia, "Palatino Linotype", serif';
  ctx.fillText(heading, width * 0.5, boxY + 72);

  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '18px Georgia, "Palatino Linotype", serif';
  ctx.fillText(subtext, width * 0.5, boxY + 126);

  ctx.fillStyle = PALETTE.mutedBrown;
  ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
  ctx.fillText(hint, width * 0.5, boxY + 184);
  ctx.restore();
}

/**
 * Renders the campaign level selection scroll.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {LevelManager} levelManager
 */
function renderLevelSelect(ctx, width, height, levelManager) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = 'bold 34px Georgia, "Palatino Linotype", serif';
  ctx.fillText('CAMPAIGN SCROLLS', width * 0.5, 108);

  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'italic 16px Georgia, "Palatino Linotype", serif';
  ctx.fillText('Press 0–4 to launch an unlocked studio • Press ESC for Menu', width * 0.5, 146);

  const cardW = 680;
  const cardH = 68;
  const startY = 195;
  const gap = 16;

  for (let i = 0; i < LEVEL_CATALOG.length; i += 1) {
    const entry = LEVEL_CATALOG[i];
    const unlocked = levelManager.isLevelUnlocked(entry.index);
    const available = levelManager.hasLevel(entry.index);
    const completed = levelManager.isLevelCompleted(entry.index);
    const x = (width - cardW) * 0.5;
    const y = startY + i * (cardH + gap);

    ctx.fillStyle = unlocked && available
      ? 'rgba(244, 232, 207, 0.92)'
      : 'rgba(213, 188, 141, 0.45)';
    ctx.fillRect(x, y, cardW, cardH);

    ctx.strokeStyle = completed
      ? PALETTE.waterBlue
      : unlocked && available
        ? PALETTE.antiqueBronze
        : PALETTE.mutedBrown;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cardW, cardH);

    ctx.textAlign = 'left';
    ctx.fillStyle = unlocked && available ? PALETTE.inkBlack : PALETTE.mutedBrown;
    ctx.font = 'bold 19px Georgia, "Palatino Linotype", serif';
    ctx.fillText(entry.name, x + 22, y + 26);

    ctx.font = '13px Georgia, "Palatino Linotype", serif';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(`Difficulty: ${entry.difficulty}`, x + 22, y + 48);

    ctx.textAlign = 'right';
    ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
    let badge = 'LOCKED';
    let badgeColor = PALETTE.mutedBrown;
    if (completed) {
      badge = 'COMPLETED';
      badgeColor = PALETTE.waterBlue;
    } else if (!available) {
      badge = 'COMING SOON';
    } else if (unlocked) {
      badge = `READY [KEY ${entry.index}]`;
      badgeColor = PALETTE.antiqueBronze;
    }
    ctx.fillStyle = badgeColor;
    ctx.fillText(badge, x + cardW - 22, y + 34);
  }

  ctx.restore();
}

/**
 * Draws the active view based on GameState.
 */
function renderStage(ctx, renderer, gameState, studio, animator, temperature, levelManager, menuUI, hudUI, effects, audio, intro, settings, profile, input, elapsed) {
  const width = renderer.logicalWidth;
  const height = renderer.logicalHeight;

  ctx.save();
  const state = gameState.current;

  if (state === GAME_STATES.INTRO) {
    intro.render(ctx, width, height);
    ctx.restore();
    return;
  }

  if (state === GAME_STATES.LOADING || state === GAME_STATES.MENU) {
    studio.renderBackdrop(ctx, 0);
    studio.renderScrollBorders(ctx);
    animator.renderAtmosphere(ctx);

    const centerX = width * 0.5;
    const headerY = state === GAME_STATES.MENU && !menuUI.subScreen ? 185 : height * 0.42;
    renderSpiralEmblem(ctx, centerX, headerY - 76, elapsed * 0.65);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.inkBlack;
    ctx.font = 'bold 42px Georgia, "Palatino Linotype", serif';
    ctx.fillText(GAME_META.title, centerX, headerY + 14);

    ctx.strokeStyle = PALETTE.antiqueBronze;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 180, headerY + 46);
    ctx.lineTo(centerX + 180, headerY + 46);
    ctx.stroke();

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = 'italic 18px Georgia, "Palatino Linotype", serif';
    ctx.fillText(`${GAME_META.subtitle} • ${GAME_META.gameId}`, centerX, headerY + 72);

    if (state === GAME_STATES.LOADING) {
      ctx.fillStyle = PALETTE.waterBlue;
      ctx.font = '16px Georgia, "Palatino Linotype", serif';
      ctx.fillText('Preparing Parchment Studio…', centerX, height - 86);
    } else {
      menuUI.renderMenu(ctx, width, height, levelManager, {
        muted: audio.muted,
        masterVolume: audio.masterVolume,
        effectsVolume: audio.effectsVolume,
        reducedMotion: animator.reducedMotion,
        showGrid: settings.showGrid,
        feedbackMessage: settings.feedbackTimer > 0 ? settings.feedbackMessage : ''
      }, profile.getSummary(levelManager));
    }
  } else if (state === GAME_STATES.LEVEL_SELECT) {
    studio.renderBackdrop(ctx, 0);
    studio.renderScrollBorders(ctx);
    animator.renderAtmosphere(ctx);
    menuUI.renderLevelSelect(ctx, width, height, levelManager);
  } else {
    const lvl = levelManager.activeLevel;
    studio.render(ctx, { showDraftingGrid: settings.showGrid, temperatureValue: animator.temperatureValue });
    animator.renderChannelRipples(ctx, studio.channels);

    if (lvl) {
      for (const screw of lvl.screws) {
        screw.render(ctx, {
          isSelected: input.selectedId === screw.id,
          isHovered: input.hoveredId === screw.id
        });
      }

      for (const hazard of lvl.hazards) {
        hazard.render(ctx);
      }

      for (const parcel of lvl.parcels) {
        parcel.render(ctx);
      }
    }

    animator.renderAtmosphere(ctx);
    effects.render(ctx);

    hudUI.render(ctx, {
      width,
      height,
      state,
      fps: renderer.fps,
      level: lvl,
      objectiveStatus: levelManager.getObjectiveStatus(),
      selectedScrewId: input.selectedId,
      temperature,
      elapsed
    });

    if (state === GAME_STATES.PAUSED) {
      menuUI.renderPauseOverlay(ctx, width, height, levelManager);
    } else if (state === GAME_STATES.WIN) {
      const nextHint = levelManager.hasNextLevel()
        ? 'SPACE / N: Next Level • R: Replay • L: Scrolls • M: Menu'
        : 'R: Replay • L: Campaign Scrolls • M: Menu';
      renderStateOverlay(
        ctx,
        width,
        height,
        'CISTERN FILLED',
        gameState.statusMessage || 'Objective complete! Water parcels delivered.',
        nextHint,
        PALETTE.waterBlue
      );
    } else if (state === GAME_STATES.LOSE) {
      renderStateOverlay(
        ctx,
        width,
        height,
        'DELIVERY LOST',
        gameState.statusMessage || 'Too many water parcels were lost before reaching the cistern.',
        'R / SPACE: Restart Level • L: Campaign Scrolls • M: Menu',
        PALETTE.mutedBrown
      );
    }
  }

  ctx.restore();
}

/**
 * Bootstraps the CALLIGRAPHY ARCHIMEDES application.
 */
function initializeApplication() {
  const canvas = document.getElementById('game-canvas');
  const loadingBanner = document.getElementById('loading-banner');

  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error('Initialization failed: #game-canvas element not found.');
  }

  const gameState = new GameState(GAME_STATES.LOADING);
  const studio = new ParchmentStudio({
    width: GameConfig.canvas.logicalWidth,
    height: GameConfig.canvas.logicalHeight
  });
  const animator = new EnvironmentAnimator({
    width: GameConfig.canvas.logicalWidth,
    height: GameConfig.canvas.logicalHeight,
    particleCount: 28
  });
  const temperature = new TemperatureSystem();
  const levelManager = new LevelManager({
    levelDefinitions: [Level0, Level1, Level2, Level3, Level4]
  });
  const menuUI = new MenuUI();
  const hudUI = new HudUI();
  const audio = new AudioManager();
  const effects = new EffectsManager();
  const intro = new IntroSequence();
  const profile = new ProfileManager();
  const saveManager = new SaveManager();
  const settings = {
    showGrid: true,
    feedbackMessage: '',
    feedbackTimer: 0
  };

  // Restore persisted campaign, profile, and settings if available
  const saved = saveManager.load();
  if (saved) {
    levelManager.importProgress(saved.campaign);
    profile.displayName = saved.profile.displayName;
    profile.trainingCompleted = saved.profile.trainingCompleted;
    profile.totalParcelsDelivered = saved.profile.totalParcelsDelivered;
    profile.bestTimes = { ...saved.profile.bestTimes };
    audio.setMuted(saved.settings.muted);
    audio.setMasterVolume(saved.settings.masterVolume);
    audio.setEffectsVolume(saved.settings.effectsVolume);
    animator.reducedMotion = saved.settings.reducedMotion;
    effects.enabled = !saved.settings.reducedMotion;
    settings.showGrid = saved.settings.showGrid;
  }

  const persistProgress = () => {
    saveManager.save({
      campaign: levelManager.exportProgress(),
      profile: {
        displayName: profile.displayName,
        trainingCompleted: profile.trainingCompleted,
        totalParcelsDelivered: profile.totalParcelsDelivered,
        bestTimes: { ...profile.bestTimes }
      },
      settings: {
        muted: audio.muted,
        masterVolume: audio.masterVolume,
        effectsVolume: audio.effectsVolume,
        reducedMotion: animator.reducedMotion,
        showGrid: settings.showGrid
      }
    });
  };
  let lastTempPhase = temperature.phase;

  const renderer = new Renderer(canvas, {
    logicalWidth: GameConfig.canvas.logicalWidth,
    logicalHeight: GameConfig.canvas.logicalHeight,
    maxDeltaSeconds: GameConfig.canvas.maxDeltaSeconds,
    maxPixelRatio: GameConfig.canvas.maxPixelRatio
  });
  const physics = new PhysicsEngine();
  const input = new InputManager(canvas, (cx, cy) => renderer.clientToLogical(cx, cy));
  input.attach();

  let transitionFade = 0;
  gameState.subscribe(() => {
    transitionFade = 0.55;
  });

  const startLevel = (index) => {
    if (!levelManager.hasLevel(index) || !levelManager.isLevelUnlocked(index)) {
      return false;
    }
    const lvl = levelManager.loadLevel(index);
    studio.setLayout({
      channels: lvl.channels,
      cisterns: lvl.cisterns,
      mounts: lvl.mounts
    });
    temperature.configure(lvl.temperatureConfig);
    lastTempPhase = temperature.phase;
    effects.clear();
    input.setSelectables(lvl.screws);
    input.select(lvl.screws[0]?.id ?? null);
    const targetMode = lvl.isTutorial ? GAME_STATES.TRAINING : GAME_STATES.PLAYING;
    if (lvl.isTutorial) {
      lvl.tutorialStepIndex = 0;
    }
    gameState.transition(targetMode, { levelIndex: lvl.index });
    return true;
  };

  renderer.setCallbacks(
    (dt, _elapsed) => {
      gameState.update(dt);
      const lvl = levelManager.activeLevel;

      if (gameState.isSimulating && lvl) {
        temperature.update(dt);
        if (temperature.enabled && temperature.phase !== lastTempPhase) {
          if (temperature.phase === TEMPERATURE_PHASES.EXPANSION) {
            audio.playThermalShift(true);
            effects.spawnThermalPulse(renderer.logicalWidth - 160, 82, true);
          } else if (temperature.phase === TEMPERATURE_PHASES.CONTRACTION) {
            audio.playThermalShift(false);
            effects.spawnThermalPulse(renderer.logicalWidth - 160, 82, false);
          }
          lastTempPhase = temperature.phase;
        }
        levelManager.updateSpawner(dt);

        if (input.wasKeyPressed('Tab') && lvl.screws.length > 1) {
          const curIdx = lvl.screws.findIndex((s) => s.id === input.selectedId);
          const nextScrew = lvl.screws[(curIdx + 1) % lvl.screws.length];
          input.select(nextScrew.id);
          audio.playMenuClick();
        }

        physics.step(
          {
            screws: lvl.screws,
            parcels: lvl.parcels,
            hazards: lvl.hazards,
            channels: lvl.channels,
            cisterns: lvl.cisterns,
            temperature,
            input,
            onParcelDelivered: (parcel) => {
              audio.playDelivery();
              effects.spawnDeliveryEffect(parcel.x, parcel.y);
              profile.recordParcelDelivered();
              persistProgress();
            },
            onHazardHitParcel: (parcel) => {
              audio.playInkSplash();
              effects.spawnInkSplash(parcel.x, parcel.y);
            }
          },
          dt
        );

        const activeScrew = lvl.screws.find((s) => s.id === input.selectedId);
        if (activeScrew) {
          if (Math.abs(activeScrew.angularVelocity) > 0.6) {
            audio.playScrewTick(Math.abs(activeScrew.angularVelocity) / activeScrew.maxAngularSpeed);
          }
          if (activeScrew.isAligned && !activeScrew._wasAligned) {
            audio.playAlignmentChime();
          }
          activeScrew._wasAligned = activeScrew.isAligned;
        }

        const status = levelManager.getObjectiveStatus();
        if (lvl.isTutorial && typeof lvl.tutorialStepIndex === 'number') {
          const step = TRAINING_STEPS[lvl.tutorialStepIndex];
          if (step && step.check({
            selectedScrew: lvl.screws.find((s) => s.id === input.selectedId) || lvl.screws[0],
            pointerClicked: input.pointer.justPressed,
            elapsed: gameState.stateElapsed,
            parcels: lvl.parcels,
            delivered: status.delivered
          })) {
            if (lvl.tutorialStepIndex < TRAINING_STEPS.length - 1) {
              lvl.tutorialStepIndex += 1;
            }
          }
        }
        if (!lvl.resultLocked) {
          if (status.isComplete) {
            lvl.resultLocked = true;
            levelManager.markCurrentLevelComplete();
            profile.recordLevelCompletion(lvl.index, gameState.stateElapsed);
            persistProgress();
            audio.playWin();
            effects.spawnWinCelebration(renderer.logicalWidth * 0.5, renderer.logicalHeight * 0.4);
            const campaignMsg = lvl.index === 0
              ? 'Training Complete! Ready for Level 1 — The First Lift.'
              : levelManager.isCampaignComplete() && lvl.index === 4
                ? 'Grand Cistern Mastered! All 5 Studios Complete!'
                : `${lvl.name} Complete! (${status.delivered}/${status.required} in ${gameState.stateElapsed.toFixed(1)}s)`;
            gameState.transition(GAME_STATES.WIN, {
              message: campaignMsg
            });
          } else if (status.isFailed) {
            lvl.resultLocked = true;
            audio.playLose();
            gameState.transition(GAME_STATES.LOSE, {
              message: `Route failed: ${status.delivered}/${status.required} delivered, ${status.lostParcels} lost.`
            });
          }
        }
      }

      if (gameState.current !== GAME_STATES.PAUSED) {
        effects.update(dt);
        animator.update(dt, temperature.value);
      }
      menuUI.updateAnimations(dt);
      if (transitionFade > 0) {
        transitionFade = Math.max(0, transitionFade - dt * 2.4);
      }
      if (settings.feedbackTimer > 0) {
        settings.feedbackTimer = Math.max(0, settings.feedbackTimer - dt);
      }

      if (gameState.current === GAME_STATES.INTRO) {
        if (
          input.wasKeyPressed('Space') ||
          input.wasKeyPressed('Enter') ||
          input.wasKeyPressed('Escape') ||
          input.pointer.justPressed
        ) {
          intro.skip();
          audio.playMenuClick();
        }
        if (intro.update(dt, audio)) {
          gameState.transition(GAME_STATES.MENU, { message: 'Studio Ready' });
        }
      } else if (gameState.current === GAME_STATES.MENU) {
        const settingsState = {
          muted: audio.muted,
          masterVolume: audio.masterVolume,
          effectsVolume: audio.effectsVolume,
          reducedMotion: animator.reducedMotion,
          showGrid: settings.showGrid,
          feedbackMessage: settings.feedbackTimer > 0 ? settings.feedbackMessage : ''
        };
        const action = menuUI.handleInput(
          renderer.logicalWidth,
          renderer.logicalHeight,
          'MENU',
          levelManager,
          input,
          settingsState
        );
        if (action) audio.playMenuClick();
        if (action === 'play') {
          startLevel(1);
        } else if (action === 'continue') {
          startLevel(levelManager.unlockedMaxIndex);
        } else if (action === 'level-select') {
          menuUI.focusedIndex = 0;
          gameState.transition(GAME_STATES.LEVEL_SELECT);
        } else if (action === 'training') {
          startLevel(0);
        } else if (action === 'profile') {
          menuUI.subScreen = 'PROFILE';
          menuUI.focusedIndex = 0;
        } else if (action === 'cycle-name') {
          profile.cycleDisplayName();
          persistProgress();
        } else if (action === 'reset-progress') {
          levelManager.resetProgress();
          profile.reset();
          saveManager.clear();
          persistProgress();
        } else if (action === 'settings') {
          menuUI.subScreen = 'SETTINGS';
          menuUI.focusedIndex = 0;
        } else if (action === 'credits') {
          menuUI.subScreen = 'CREDITS';
          menuUI.focusedIndex = 0;
        } else if (action === 'toggle-sound') {
          audio.setMuted(!audio.muted);
          settings.feedbackMessage = audio.muted ? 'Audio Muted' : 'Audio Enabled';
          settings.feedbackTimer = 2.0;
        } else if (action === 'master-slider' || action === 'master-slider:inc' || action === 'master-slider:dec') {
          const delta = action === 'master-slider:dec' ? -0.1 : 0.1;
          const next = action === 'master-slider'
            ? (Math.round(audio.masterVolume * 4) + 1) % 5 * 0.25
            : Math.max(0, Math.min(1, audio.masterVolume + delta));
          audio.setMasterVolume(next);
          settings.feedbackMessage = `Master Volume: ${Math.round(audio.masterVolume * 100)}%`;
          settings.feedbackTimer = 2.0;
        } else if (action === 'effects-slider' || action === 'effects-slider:inc' || action === 'effects-slider:dec') {
          const delta = action === 'effects-slider:dec' ? -0.1 : 0.1;
          const next = action === 'effects-slider'
            ? (Math.round(audio.effectsVolume * 4) + 1) % 5 * 0.25
            : Math.max(0, Math.min(1, audio.effectsVolume + delta));
          audio.setEffectsVolume(next);
          settings.feedbackMessage = `Effects Volume: ${Math.round(audio.effectsVolume * 100)}%`;
          settings.feedbackTimer = 2.0;
        } else if (action === 'toggle-motion') {
          animator.reducedMotion = !animator.reducedMotion;
          effects.enabled = !animator.reducedMotion;
          settings.feedbackMessage = `Animations: ${animator.reducedMotion ? 'Reduced' : 'Full'}`;
          settings.feedbackTimer = 2.0;
        } else if (action === 'toggle-grid') {
          settings.showGrid = !settings.showGrid;
          settings.feedbackMessage = `Drafting Grid: ${settings.showGrid ? 'Visible' : 'Hidden'}`;
          settings.feedbackTimer = 2.0;
        } else if (action === 'restore-defaults') {
          audio.setMuted(false);
          audio.setMasterVolume(0.7);
          audio.setEffectsVolume(0.8);
          animator.reducedMotion = false;
          effects.enabled = true;
          settings.showGrid = true;
          settings.feedbackMessage = 'Default Settings Restored';
          settings.feedbackTimer = 2.2;
        } else if (action === 'close-subscreen' || (menuUI.subScreen && input.wasKeyPressed('Escape'))) {
          persistProgress();
          menuUI.subScreen = null;
          menuUI.focusedIndex = 0;
        } else if (!menuUI.subScreen) {
          if (input.wasKeyPressed('Space')) {
            startLevel(1);
          } else if (input.wasKeyPressed('KeyT')) {
            startLevel(0);
          } else if (input.wasKeyPressed('KeyL')) {
            menuUI.focusedIndex = 0;
            gameState.transition(GAME_STATES.LEVEL_SELECT);
          }
        }
      } else if (gameState.current === GAME_STATES.LEVEL_SELECT) {
        const action = menuUI.handleInput(
          renderer.logicalWidth,
          renderer.logicalHeight,
          'LEVEL_SELECT',
          levelManager,
          input
        );
        if (action === 'back-menu' || input.wasKeyPressed('Escape') || input.wasKeyPressed('KeyM')) {
          menuUI.focusedIndex = 0;
          gameState.transition(GAME_STATES.MENU);
        } else if (action && action.startsWith('level-')) {
          startLevel(Number(action.replace('level-', '')));
        } else if (input.wasKeyPressed('Digit0')) {
          startLevel(0);
        } else if (input.wasKeyPressed('Digit1')) {
          startLevel(1);
        } else if (input.wasKeyPressed('Digit2')) {
          startLevel(2);
        } else if (input.wasKeyPressed('Digit3')) {
          startLevel(3);
        } else if (input.wasKeyPressed('Digit4')) {
          startLevel(4);
        }
      } else if (gameState.isSimulating || gameState.current === GAME_STATES.PAUSED) {
        if (gameState.current === GAME_STATES.PAUSED) {
          const pauseAction = menuUI.handleInput(
            renderer.logicalWidth,
            renderer.logicalHeight,
            'PAUSED',
            levelManager,
            input
          );
          if (pauseAction) audio.playMenuClick();
          if (pauseAction === 'resume') {
            gameState.togglePause();
          } else if (pauseAction === 'restart') {
            audio.playRestart();
            startLevel(levelManager.currentIndex);
          } else if (pauseAction === 'level-select') {
            menuUI.focusedIndex = 0;
            gameState.transition(GAME_STATES.LEVEL_SELECT);
          } else if (pauseAction === 'main-menu') {
            menuUI.focusedIndex = 0;
            gameState.transition(GAME_STATES.MENU);
          }
        }
        if (input.wasKeyPressed('KeyP') || input.wasKeyPressed('Escape')) {
          menuUI.focusedIndex = 0;
          gameState.togglePause();
        } else if (input.wasKeyPressed('KeyR')) {
          audio.playRestart();
          startLevel(levelManager.currentIndex);
        } else if (input.wasKeyPressed('KeyL')) {
          gameState.transition(GAME_STATES.LEVEL_SELECT);
        } else if (gameState.current === GAME_STATES.PAUSED && input.wasKeyPressed('KeyM')) {
          gameState.transition(GAME_STATES.MENU);
        }
      } else if (gameState.current === GAME_STATES.WIN) {
        if ((input.wasKeyPressed('Space') || input.wasKeyPressed('KeyN')) && levelManager.hasNextLevel()) {
          startLevel(levelManager.currentIndex + 1);
        } else if (input.wasKeyPressed('KeyR')) {
          audio.playRestart();
          startLevel(levelManager.currentIndex);
        } else if (input.wasKeyPressed('KeyL')) {
          gameState.transition(GAME_STATES.LEVEL_SELECT);
        } else if (input.wasKeyPressed('KeyM')) {
          gameState.transition(GAME_STATES.MENU);
        }
      } else if (gameState.current === GAME_STATES.LOSE) {
        if (input.wasKeyPressed('KeyR') || input.wasKeyPressed('Space')) {
          startLevel(levelManager.currentIndex);
        } else if (input.wasKeyPressed('KeyL')) {
          gameState.transition(GAME_STATES.LEVEL_SELECT);
        } else if (input.wasKeyPressed('KeyM')) {
          gameState.transition(GAME_STATES.MENU);
        }
      }

      input.endFrame();
    },
    (ctx, _dt, elapsed) => {
      renderStage(ctx, renderer, gameState, studio, animator, temperature, levelManager, menuUI, hudUI, effects, audio, intro, settings, profile, input, elapsed);
      if (transitionFade > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(244, 232, 207, ${transitionFade})`;
        ctx.fillRect(0, 0, renderer.logicalWidth, renderer.logicalHeight);
        ctx.restore();
      }
    }
  );

  renderer.start();
  gameState.transition(GAME_STATES.INTRO, { message: 'Opening Parchment Studio' });

  // Auto-pause active simulation if the browser tab loses visibility
  if (typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && gameState.isSimulating) {
        gameState.togglePause();
        audio.suspend();
      }
    });
  }

  if (loadingBanner) {
    window.requestAnimationFrame(() => {
      loadingBanner.classList.add('is-ready');
    });
  }

  console.info(
    `[${GAME_META.gameId}] ${GAME_META.title} initialized in state ${gameState.current}.`
  );

  return { renderer, gameState, input, physics, levelManager, temperature, menuUI, hudUI, audio, effects, intro, profile, saveManager, settings, startLevel };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApplication, { once: true });
} else {
  initializeApplication();
}
