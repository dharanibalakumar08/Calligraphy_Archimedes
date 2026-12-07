/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Application Entry Point — Milestone 02
 */

import { Renderer } from './systems/Renderer.js';

const GAME_META = Object.freeze({
  title: 'CALLIGRAPHY ARCHIMEDES',
  gameId: 'G1522',
  subtitle: 'Ink-Stroke Archimedes Physics Puzzle',
  logicalWidth: 1280,
  logicalHeight: 720
});

const PALETTE = Object.freeze({
  parchmentLight: '#f4e8cf',
  parchmentBase: '#ead8b4',
  parchmentEdge: '#d2b786',
  inkBlack: '#1e1915',
  inkSoft: '#4a3d33',
  waterBlue: '#2b6d8c',
  antiqueBronze: '#9c7438',
  mutedBrown: '#5c4738'
});

/**
 * Draws the parchment studio stage onto the 2D canvas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {number} elapsed
 * @param {number} fps
 */
function renderStage(ctx, width, height, elapsed, fps) {
  ctx.save();

  // Warm aged-paper background gradient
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

  // Outer calligraphy ink & bronze border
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

  // Corner ink flourishes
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

  // Central rotating Archimedes spiral emblem (delta-time driven)
  const centerX = width * 0.5;
  const centerY = height * 0.42;
  const spiralOriginY = centerY - 64;
  const rotationPhase = elapsed * 0.65;

  ctx.save();
  ctx.translate(centerX, spiralOriginY);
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

  // Title typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = 'bold 46px Georgia, "Palatino Linotype", serif';
  ctx.fillText(GAME_META.title, centerX, centerY + 38);

  // Decorative ink divider
  ctx.strokeStyle = PALETTE.antiqueBronze;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 180, centerY + 74);
  ctx.lineTo(centerX + 180, centerY + 74);
  ctx.stroke();

  // Subtitle & Game ID
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'italic 20px Georgia, "Palatino Linotype", serif';
  ctx.fillText(GAME_META.subtitle, centerX, centerY + 104);

  ctx.fillStyle = PALETTE.mutedBrown;
  ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
  ctx.fillText(`GAME ID: ${GAME_META.gameId}`, centerX, centerY + 136);

  // Engine status & frame telemetry
  ctx.fillStyle = PALETTE.waterBlue;
  ctx.font = '15px Georgia, "Palatino Linotype", serif';
  const fpsLabel = fps > 0 ? `${fps} FPS` : 'Stabilizing…';
  ctx.fillText(`Canvas Rendering Engine Active • ${fpsLabel}`, centerX, height - 86);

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

  const renderer = new Renderer(canvas, {
    logicalWidth: GAME_META.logicalWidth,
    logicalHeight: GAME_META.logicalHeight,
    maxDeltaSeconds: 0.05,
    maxPixelRatio: 2
  });

  renderer.setCallbacks(
    (_dt, _elapsed) => {
      // Frame update hook ready for game state & simulation in upcoming milestones.
    },
    (ctx, _dt, elapsed) => {
      renderStage(
        ctx,
        renderer.logicalWidth,
        renderer.logicalHeight,
        elapsed,
        renderer.fps
      );
    }
  );

  renderer.start();

  if (loadingBanner) {
    window.requestAnimationFrame(() => {
      loadingBanner.classList.add('is-ready');
    });
  }

  console.info(
    `[${GAME_META.gameId}] ${GAME_META.title} rendering engine started (${renderer.logicalWidth}x${renderer.logicalHeight}, DPR ${renderer.pixelRatio}).`
  );

  return renderer;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApplication, { once: true });
} else {
  initializeApplication();
}
