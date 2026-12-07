/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Application Entry Point — Milestone 03
 */

import { GameConfig } from './config/GameConfig.js';
import { Renderer } from './systems/Renderer.js';
import { GameState, GAME_STATES } from './systems/GameState.js';
import { InputManager } from './systems/InputManager.js';
import { PhysicsEngine } from './systems/PhysicsEngine.js';
import { ParchmentStudio } from './environment/ParchmentStudio.js';
import { EnvironmentAnimator } from './environment/EnvironmentAnimator.js';
import { TemperatureSystem, TEMPERATURE_PHASES } from './environment/TemperatureSystem.js';
import { ArchimedesScrew } from './entities/ArchimedesScrew.js';
import { WaterParcel } from './entities/WaterParcel.js';

const GAME_META = GameConfig.meta;
const PALETTE = GameConfig.palette;

/**
 * Draws the parchment studio backdrop and border frame.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 */
function renderParchmentBackdrop(ctx, width, height) {
  const bgGradient = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    width * 0.08,
    width * 0.5,
    height * 0.5,
    width * 0.7
  );
  bgGradient.addColorStop(0, PALETTE.parchmentLight);
  bgGradient.addColorStop(0.68, PALETTE.parchmentBase);
  bgGradient.addColorStop(1, PALETTE.parchmentEdge);

  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  const margin = 28;
  ctx.strokeStyle = PALETTE.antiqueBronze;
  ctx.lineWidth = 3;
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

  const innerMargin = 38;
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(
    innerMargin,
    innerMargin,
    width - innerMargin * 2,
    height - innerMargin * 2
  );

  const corners = [
    [innerMargin, innerMargin, 1, 1],
    [width - innerMargin, innerMargin, -1, 1],
    [innerMargin, height - innerMargin, 1, -1],
    [width - innerMargin, height - innerMargin, -1, -1]
  ];
  ctx.strokeStyle = PALETTE.mutedBrown;
  ctx.lineWidth = 2;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 24);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 24, cy);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + dx * 12, cy + dy * 12, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.antiqueBronze;
    ctx.fill();
  }
}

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
    if (t === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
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
 * @param {string} accentColor
 */
function renderStateOverlay(ctx, width, height, heading, subtext, accentColor) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 25, 21, 0.42)';
  ctx.fillRect(0, 0, width, height);

  const boxW = 540;
  const boxH = 220;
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
  ctx.fillText(heading, width * 0.5, boxY + 82);

  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '18px Georgia, "Palatino Linotype", serif';
  ctx.fillText(subtext, width * 0.5, boxY + 138);
  ctx.restore();
}

/**
 * Draws the active view based on GameState.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Renderer} renderer
 * @param {GameState} gameState
 * @param {ParchmentStudio} studio
 * @param {number} elapsed
 */
function renderStage(ctx, renderer, gameState, studio, animator, temperature, screws, parcels, input, elapsed) {
  const width = renderer.logicalWidth;
  const height = renderer.logicalHeight;

  ctx.save();
  const state = gameState.current;

  if (state === GAME_STATES.LOADING || state === GAME_STATES.MENU) {
    studio.renderBackdrop(ctx, 0);
    studio.renderScrollBorders(ctx);
    animator.renderAtmosphere(ctx);

    const centerX = width * 0.5;
    const centerY = height * 0.42;
    renderSpiralEmblem(ctx, centerX, centerY - 64, elapsed * 0.65);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.inkBlack;
    ctx.font = 'bold 46px Georgia, "Palatino Linotype", serif';
    ctx.fillText(GAME_META.title, centerX, centerY + 38);

    ctx.strokeStyle = PALETTE.antiqueBronze;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 180, centerY + 74);
    ctx.lineTo(centerX + 180, centerY + 74);
    ctx.stroke();

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = 'italic 20px Georgia, "Palatino Linotype", serif';
    ctx.fillText(GAME_META.subtitle, centerX, centerY + 104);

    ctx.fillStyle = PALETTE.mutedBrown;
    ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
    ctx.fillText(`GAME ID: ${GAME_META.gameId}`, centerX, centerY + 136);

    ctx.fillStyle = PALETTE.waterBlue;
    ctx.font = '16px Georgia, "Palatino Linotype", serif';
    const prompt = state === GAME_STATES.LOADING
      ? 'Preparing Parchment Studio…'
      : 'Press SPACE or ENTER to Enter Training Studio';
    ctx.fillText(prompt, centerX, height - 86);
  } else {
    studio.render(ctx, { showDraftingGrid: true, temperatureValue: animator.temperatureValue });
    animator.renderChannelRipples(ctx, studio.channels);

    for (const screw of screws) {
      screw.render(ctx, {
        isSelected: input.selectedId === screw.id,
        isHovered: input.hoveredId === screw.id
      });
    }

    for (const parcel of parcels) {
      parcel.render(ctx);
    }

    animator.renderAtmosphere(ctx);

    // Active studio workspace header
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.inkBlack;
    ctx.font = 'bold 20px Georgia, "Palatino Linotype", serif';
    ctx.fillText(
      `${GAME_META.title} — Level ${gameState.currentLevelIndex}`,
      56,
      64
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.mutedBrown;
    ctx.font = '15px Georgia, "Palatino Linotype", serif';
    const fpsText = renderer.fps > 0 ? `${renderer.fps} FPS` : 'Stabilizing…';
    ctx.fillText(`STATE: ${state} • ${fpsText}`, width - 56, 64);

    // Selected screw mechanical telemetry
    const activeScrew = screws.find((s) => s.id === input.selectedId) || screws[0];
    if (activeScrew) {
      ctx.textAlign = 'left';
      ctx.fillStyle = activeScrew.isAligned ? PALETTE.waterBlue : PALETTE.mutedBrown;
      ctx.font = '14px Georgia, "Palatino Linotype", serif';
      const alignLabel = activeScrew.isAligned ? 'ALIGNED' : 'MISALIGNED (W/S to tilt)';
      ctx.fillText(
        `${activeScrew.label} • Spin: ${activeScrew.angularVelocity.toFixed(2)} rad/s • ${alignLabel}`,
        56,
        90
      );
    }

    // Temperature HUD indicator
    const tempInfo = temperature.getDisplayData();
    ctx.textAlign = 'right';
    ctx.fillStyle =
      tempInfo.phase === TEMPERATURE_PHASES.EXPANSION
        ? '#b85c24'
        : tempInfo.phase === TEMPERATURE_PHASES.CONTRACTION
          ? PALETTE.waterBlue
          : PALETTE.mutedBrown;
    ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
    ctx.fillText(
      `TEMP: ${tempInfo.celsius}°C • ${tempInfo.label}`,
      width - 56,
      90
    );

    if (state === GAME_STATES.PAUSED) {
      renderStateOverlay(
        ctx,
        width,
        height,
        'STUDIO PAUSED',
        gameState.statusMessage || 'Resume to continue operating the Archimedes rigs.',
        PALETTE.antiqueBronze
      );
    } else if (state === GAME_STATES.WIN) {
      renderStateOverlay(
        ctx,
        width,
        height,
        'CISTERN FILLED',
        gameState.statusMessage || 'Water parcels delivered successfully.',
        PALETTE.waterBlue
      );
    } else if (state === GAME_STATES.LOSE) {
      renderStateOverlay(
        ctx,
        width,
        height,
        'INK OBSTRUCTION',
        gameState.statusMessage || 'The water route was lost. Restart the studio.',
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
    height: GameConfig.canvas.logicalHeight,
    channels: [
      { x1: 210, y1: 514, x2: 420, y2: 514, width: 24 },
      { x1: 590, y1: 336, x2: 985, y2: 245, width: 24 }
    ],
    cisterns: [
      { type: 'source', x: 110, y: 472, width: 100, height: 85, capacity: 4, filled: 4, label: 'SOURCE BASIN' },
      { type: 'target', x: 960, y: 195, width: 130, height: 100, capacity: 3, filled: 0, label: 'UPPER CISTERN' }
    ],
    mounts: [
      { x: 505, y: 425, radius: 18 }
    ]
  });
  const animator = new EnvironmentAnimator({
    width: GameConfig.canvas.logicalWidth,
    height: GameConfig.canvas.logicalHeight,
    particleCount: 28
  });
  const temperature = new TemperatureSystem({
    cycleDuration: GameConfig.temperature.defaultCycleDuration,
    enabled: true
  });
  const screws = [
    new ArchimedesScrew({
      id: 'screw-1',
      x: 505,
      y: 425,
      length: 250,
      radius: 26,
      tiltAngle: -Math.PI / 4,
      targetAngle: -Math.PI / 4,
      label: 'Primary Auger'
    })
  ];
  const parcels = [];
  let spawnCooldown = 0;
  let spawnedCount = 0;

  const resetSimulation = () => {
    parcels.length = 0;
    spawnCooldown = 0.2;
    spawnedCount = 0;
    temperature.reset();
    for (const cistern of studio.cisterns) {
      cistern.filled = cistern.type === 'source' ? cistern.capacity : 0;
    }
    for (const screw of screws) {
      screw.angularVelocity = 0;
      screw.tiltVelocity = 0;
      screw.tiltAngle = screw.targetAngle;
    }
  };
  resetSimulation();

  const renderer = new Renderer(canvas, {
    logicalWidth: GameConfig.canvas.logicalWidth,
    logicalHeight: GameConfig.canvas.logicalHeight,
    maxDeltaSeconds: GameConfig.canvas.maxDeltaSeconds,
    maxPixelRatio: GameConfig.canvas.maxPixelRatio
  });
  const physics = new PhysicsEngine();
  const input = new InputManager(canvas, (cx, cy) => renderer.clientToLogical(cx, cy));
  input.attach();
  input.setSelectables(screws);
  input.select('screw-1');

  renderer.setCallbacks(
    (dt, _elapsed) => {
      gameState.update(dt);
      if (gameState.isSimulating) {
        temperature.update(dt);
      }
      animator.update(dt, temperature.value);
      if (gameState.isSimulating) {
        spawnCooldown -= dt;
        if (spawnCooldown <= 0 && spawnedCount < 4) {
          spawnedCount += 1;
          spawnCooldown = 1.6;
          parcels.push(new WaterParcel({ id: `p-${spawnedCount}`, x: 215, y: 514 }));
          const source = studio.cisterns.find((c) => c.type === 'source');
          if (source && source.filled > 0) source.filled -= 1;
        }

        physics.step(
          {
            screws,
            parcels,
            channels: studio.channels,
            cisterns: studio.cisterns,
            temperature,
            input,
            onParcelDelivered: (_parcel, cistern) => {
              if (cistern.filled >= cistern.capacity) {
                gameState.transition(GAME_STATES.WIN, {
                  message: 'Upper Cistern filled via Archimedes lift!'
                });
              }
            }
          },
          dt
        );
      }

      if (gameState.current === GAME_STATES.MENU) {
        if (input.wasKeyPressed('Space') || input.wasKeyPressed('Enter')) {
          resetSimulation();
          gameState.transition(GAME_STATES.TRAINING, { levelIndex: 0 });
        }
      } else if (gameState.isSimulating || gameState.current === GAME_STATES.PAUSED) {
        if (input.wasKeyPressed('KeyP') || input.wasKeyPressed('Escape')) {
          gameState.togglePause();
        } else if (input.wasKeyPressed('KeyR')) {
          resetSimulation();
        }
      } else if (gameState.current === GAME_STATES.WIN || gameState.current === GAME_STATES.LOSE) {
        if (input.wasKeyPressed('KeyR') || input.wasKeyPressed('Space')) {
          resetSimulation();
          gameState.transition(GAME_STATES.TRAINING, { levelIndex: 0 });
        }
      }

      input.endFrame();
    },
    (ctx, _dt, elapsed) => {
      renderStage(ctx, renderer, gameState, studio, animator, temperature, screws, parcels, input, elapsed);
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

  return { renderer, gameState, input, physics, parcels, temperature };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApplication, { once: true });
} else {
  initializeApplication();
}
