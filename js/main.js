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
function renderStage(ctx, renderer, gameState, studio, animator, temperature, levelManager, menuUI, input, elapsed) {
  const width = renderer.logicalWidth;
  const height = renderer.logicalHeight;

  ctx.save();
  const state = gameState.current;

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
      menuUI.renderMenu(ctx, width, height, levelManager);
    }
  } else if (state === GAME_STATES.LEVEL_SELECT) {
    studio.renderBackdrop(ctx, 0);
    studio.renderScrollBorders(ctx);
    animator.renderAtmosphere(ctx);
    menuUI.renderLevelSelect(ctx, width, height, levelManager);
  } else {
    const lvl = levelManager.activeLevel;
    studio.render(ctx, { showDraftingGrid: true, temperatureValue: animator.temperatureValue });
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

    // Studio HUD Header
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.inkBlack;
    ctx.font = 'bold 19px Georgia, "Palatino Linotype", serif';
    ctx.fillText(lvl ? lvl.name : `${GAME_META.title} — Level ${gameState.currentLevelIndex}`, 56, 60);

    const objStatus = levelManager.getObjectiveStatus();
    ctx.fillStyle = PALETTE.waterBlue;
    ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
    ctx.fillText(
      `Delivered: ${objStatus.delivered}/${objStatus.required} • Supply: ${objStatus.remainingSupply} • Lost: ${objStatus.lostParcels}`,
      56,
      84
    );

    if (lvl) {
      const activeScrew = lvl.screws.find((s) => s.id === input.selectedId) || lvl.screws[0];
      if (activeScrew) {
        ctx.fillStyle = activeScrew.isAligned ? PALETTE.inkSoft : '#9b3d26';
        ctx.font = '13px Georgia, "Palatino Linotype", serif';
        const alignLabel = activeScrew.isAligned ? 'ALIGNED' : 'MISALIGNED (W/S to tilt)';
        ctx.fillText(
          `${activeScrew.label} • Spin: ${activeScrew.angularVelocity.toFixed(2)} rad/s • ${alignLabel}`,
          56,
          106
        );
      }

      // Objective & controls bar at bottom of studio
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = 'italic 14px Georgia, "Palatino Linotype", serif';
      ctx.fillText(lvl.objectiveText, width * 0.5, height - 66);

      ctx.fillStyle = PALETTE.mutedBrown;
      ctx.font = '12px Georgia, "Palatino Linotype", serif';
      ctx.fillText(
        'Controls: [Click/Tab] Select Screw • [A/D or ←/→] Rotate • [W/S or ↑/↓] Align • [P] Pause • [R] Restart',
        width * 0.5,
        height - 46
      );

      // Interactive Training Studio banner & highlight ring
      if (lvl.isTutorial && typeof lvl.tutorialStepIndex === 'number') {
        const step = TRAINING_STEPS[Math.min(lvl.tutorialStepIndex, TRAINING_STEPS.length - 1)];
        if (step) {
          if (step.highlight) {
            const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.5);
            ctx.save();
            ctx.strokeStyle = `rgba(43, 109, 140, ${0.45 + pulse * 0.4})`;
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 5]);
            ctx.beginPath();
            ctx.arc(step.highlight.x, step.highlight.y, step.highlight.radius + pulse * 6, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          const boxW = 660;
          const boxH = 58;
          const boxX = (width - boxW) * 0.5;
          const boxY = 120;
          ctx.fillStyle = 'rgba(244, 232, 207, 0.94)';
          ctx.fillRect(boxX, boxY, boxW, boxH);
          ctx.strokeStyle = PALETTE.waterBlue;
          ctx.lineWidth = 2;
          ctx.strokeRect(boxX, boxY, boxW, boxH);

          ctx.textAlign = 'center';
          ctx.fillStyle = PALETTE.waterBlue;
          ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
          ctx.fillText(`${step.title} (${lvl.tutorialStepIndex + 1}/${TRAINING_STEPS.length})`, width * 0.5, boxY + 19);

          ctx.fillStyle = PALETTE.inkBlack;
          ctx.font = '13px Georgia, "Palatino Linotype", serif';
          ctx.fillText(step.instruction, width * 0.5, boxY + 41);
          ctx.restore();
        }
      }
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.mutedBrown;
    ctx.font = '14px Georgia, "Palatino Linotype", serif';
    const fpsText = renderer.fps > 0 ? `${renderer.fps} FPS` : 'Stabilizing…';
    ctx.fillText(`STATE: ${state} • ${fpsText}`, width - 56, 60);

    if (temperature.enabled) {
      const tempInfo = temperature.getDisplayData();
      ctx.fillStyle =
        tempInfo.phase === TEMPERATURE_PHASES.EXPANSION
          ? '#b85c24'
          : tempInfo.phase === TEMPERATURE_PHASES.CONTRACTION
            ? PALETTE.waterBlue
            : PALETTE.mutedBrown;
      ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
      ctx.fillText(`TEMP: ${tempInfo.celsius}°C • ${tempInfo.label}`, width - 56, 84);

      // Compact thermal gauge bar
      const barW = 140;
      const barH = 6;
      const barX = width - 56 - barW;
      const barY = 98;
      ctx.fillStyle = 'rgba(92, 71, 56, 0.2)';
      ctx.fillRect(barX, barY, barW, barH);
      const norm = (tempInfo.value + 1) * 0.5;
      ctx.fillStyle = tempInfo.value >= 0 ? '#b85c24' : PALETTE.waterBlue;
      ctx.fillRect(barX, barY, barW * norm, barH);
      ctx.strokeStyle = PALETTE.inkBlack;
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);
    } else {
      ctx.fillStyle = PALETTE.mutedBrown;
      ctx.font = '13px Georgia, "Palatino Linotype", serif';
      ctx.fillText('TEMP: 25°C • Stable Studio', width - 56, 84);
    }

    if (state === GAME_STATES.PAUSED) {
      renderStateOverlay(
        ctx,
        width,
        height,
        'STUDIO PAUSED',
        gameState.statusMessage || 'Resume to continue operating the Archimedes rigs.',
        'Press P or ESC to Resume • R to Restart • M for Menu',
        PALETTE.antiqueBronze
      );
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

  const renderer = new Renderer(canvas, {
    logicalWidth: GameConfig.canvas.logicalWidth,
    logicalHeight: GameConfig.canvas.logicalHeight,
    maxDeltaSeconds: GameConfig.canvas.maxDeltaSeconds,
    maxPixelRatio: GameConfig.canvas.maxPixelRatio
  });
  const physics = new PhysicsEngine();
  const input = new InputManager(canvas, (cx, cy) => renderer.clientToLogical(cx, cy));
  input.attach();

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
        levelManager.updateSpawner(dt);

        if (input.wasKeyPressed('Tab') && lvl.screws.length > 1) {
          const curIdx = lvl.screws.findIndex((s) => s.id === input.selectedId);
          const nextScrew = lvl.screws[(curIdx + 1) % lvl.screws.length];
          input.select(nextScrew.id);
        }

        physics.step(
          {
            screws: lvl.screws,
            parcels: lvl.parcels,
            hazards: lvl.hazards,
            channels: lvl.channels,
            cisterns: lvl.cisterns,
            temperature,
            input
          },
          dt
        );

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
            const campaignMsg = levelManager.isCampaignComplete() && lvl.index === 4
              ? 'Grand Cistern Mastered! All 5 Studios Complete!'
              : `${lvl.name} Complete! (${status.delivered}/${status.required} in ${gameState.stateElapsed.toFixed(1)}s)`;
            gameState.transition(GAME_STATES.WIN, {
              message: campaignMsg
            });
          } else if (status.isFailed) {
            lvl.resultLocked = true;
            gameState.transition(GAME_STATES.LOSE, {
              message: `Route failed: ${status.delivered}/${status.required} delivered, ${status.lostParcels} lost.`
            });
          }
        }
      }

      animator.update(dt, temperature.value);

      if (gameState.current === GAME_STATES.MENU) {
        const action = menuUI.handleInput(
          renderer.logicalWidth,
          renderer.logicalHeight,
          'MENU',
          levelManager,
          input
        );
        if (action === 'play') {
          startLevel(1);
        } else if (action === 'continue') {
          startLevel(levelManager.unlockedMaxIndex);
        } else if (action === 'level-select') {
          menuUI.focusedIndex = 0;
          gameState.transition(GAME_STATES.LEVEL_SELECT);
        } else if (action === 'training') {
          startLevel(0);
        } else if (action === 'settings') {
          menuUI.subScreen = 'SETTINGS';
          menuUI.focusedIndex = 0;
        } else if (action === 'credits') {
          menuUI.subScreen = 'CREDITS';
          menuUI.focusedIndex = 0;
        } else if (action === 'close-subscreen' || (menuUI.subScreen && input.wasKeyPressed('Escape'))) {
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
        if (input.wasKeyPressed('KeyP') || input.wasKeyPressed('Escape')) {
          gameState.togglePause();
        } else if (input.wasKeyPressed('KeyR')) {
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
      renderStage(ctx, renderer, gameState, studio, animator, temperature, levelManager, menuUI, input, elapsed);
    }
  );

  renderer.start();
  gameState.transition(GAME_STATES.MENU, { message: 'Studio Ready' });

  if (loadingBanner) {
    window.requestAnimationFrame(() => {
      loadingBanner.classList.add('is-ready');
    });
  }

  console.info(
    `[${GAME_META.gameId}] ${GAME_META.title} initialized in state ${gameState.current}.`
  );

  return { renderer, gameState, input, physics, levelManager, temperature, menuUI, startLevel };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApplication, { once: true });
} else {
  initializeApplication();
}
