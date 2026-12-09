/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Parchment Studio Environment — Milestone 06
 *
 * Provides reusable procedural rendering and geometry helpers for the
 * aged-paper studio, scroll borders, drafting grid, water channels,
 * source/target cisterns, and bronze workshop mounts.
 */

import { GameConfig } from '../config/GameConfig.js';

export class ParchmentStudio {
  /**
   * @param {Object} [options]
   * @param {number} [options.width]
   * @param {number} [options.height]
   * @param {Array<Object>} [options.channels]
   * @param {Array<Object>} [options.cisterns]
   * @param {Array<Object>} [options.mounts]
   */
  constructor(options = {}) {
    this.width = options.width ?? GameConfig.canvas.logicalWidth;
    this.height = options.height ?? GameConfig.canvas.logicalHeight;

    this.channels = Array.isArray(options.channels) ? options.channels : [];
    this.cisterns = Array.isArray(options.cisterns) ? options.cisterns : [];
    this.mounts = Array.isArray(options.mounts) ? options.mounts : [];

    this._paperFibers = this._generatePaperFibers(56);
    this._cachedGradient = null;
    this._cachedGradientCtx = null;
  }

  /**
   * Configures the studio layout for a level.
   * @param {Object} layout
   */
  setLayout(layout = {}) {
    this.channels = Array.isArray(layout.channels) ? layout.channels : [];
    this.cisterns = Array.isArray(layout.cisterns) ? layout.cisterns : [];
    this.mounts = Array.isArray(layout.mounts) ? layout.mounts : [];
  }

  /**
   * Generates deterministic subtle paper fiber strokes for aged-parchment texture.
   * @param {number} count
   * @returns {Array<{x: number, y: number, len: number, angle: number, alpha: number}>}
   */
  _generatePaperFibers(count) {
    const fibers = [];
    let seed = 1522;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i += 1) {
      fibers.push({
        x: 60 + nextRand() * (this.width - 120),
        y: 60 + nextRand() * (this.height - 120),
        len: 10 + nextRand() * 26,
        angle: nextRand() * Math.PI,
        alpha: 0.04 + nextRand() * 0.06
      });
    }
    return fibers;
  }

  /**
   * Renders the complete parchment studio background, borders, channels, and cisterns.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} [renderOptions]
   * @param {boolean} [renderOptions.showDraftingGrid=true]
   * @param {number} [renderOptions.temperatureValue=0]
   */
  render(ctx, renderOptions = {}) {
    const showDraftingGrid = renderOptions.showDraftingGrid ?? true;
    const temperatureValue = renderOptions.temperatureValue ?? 0;

    ctx.save();
    this.renderBackdrop(ctx, temperatureValue);
    if (showDraftingGrid) {
      this.renderDraftingGrid(ctx);
    }
    this.renderScrollBorders(ctx);
    this.renderMounts(ctx);
    this.renderChannels(ctx);
    this.renderCisterns(ctx);
    ctx.restore();
  }

  /**
   * Renders the aged-paper gradient, subtle fibers, and optional thermal tint.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} temperatureValue
   */
  renderBackdrop(ctx, temperatureValue = 0) {
    const { palette } = GameConfig;
    const w = this.width;
    const h = this.height;

    if (!this._cachedGradient || this._cachedGradientCtx !== ctx) {
      const bgGradient = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        w * 0.08,
        w * 0.5,
        h * 0.5,
        w * 0.72
      );
      bgGradient.addColorStop(0, palette.parchmentLight);
      bgGradient.addColorStop(0.68, palette.parchmentBase);
      bgGradient.addColorStop(1, palette.parchmentEdge);
      this._cachedGradient = bgGradient;
      this._cachedGradientCtx = ctx;
    }

    ctx.fillStyle = this._cachedGradient;
    ctx.fillRect(0, 0, w, h);

    // Subtle temperature wash (warm amber on expansion, cool slate on contraction)
    if (Math.abs(temperatureValue) > 0.02) {
      ctx.fillStyle = temperatureValue > 0
        ? `rgba(205, 138, 62, ${Math.min(0.14, Math.abs(temperatureValue) * 0.12)})`
        : `rgba(43, 109, 140, ${Math.min(0.14, Math.abs(temperatureValue) * 0.12)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Aged paper fiber strokes
    ctx.lineWidth = 1;
    for (const fiber of this._paperFibers) {
      ctx.strokeStyle = `rgba(92, 71, 56, ${fiber.alpha})`;
      ctx.beginPath();
      ctx.moveTo(fiber.x, fiber.y);
      ctx.lineTo(
        fiber.x + Math.cos(fiber.angle) * fiber.len,
        fiber.y + Math.sin(fiber.angle) * fiber.len
      );
      ctx.stroke();
    }
  }

  /**
   * Renders faint architectural drafting lines across the studio workspace.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderDraftingGrid(ctx) {
    const margin = GameConfig.canvas.innerMargin + 12;
    const step = 48;

    ctx.save();
    ctx.strokeStyle = 'rgba(92, 71, 56, 0.08)';
    ctx.lineWidth = 1;

    for (let x = margin; x < this.width - margin; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, margin);
      ctx.lineTo(x, this.height - margin);
      ctx.stroke();
    }

    for (let y = margin; y < this.height - margin; y += step) {
      ctx.beginPath();
      ctx.moveTo(margin, y);
      ctx.lineTo(this.width - margin, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Renders scroll-inspired borders, bronze caps, and calligraphy corner flourishes.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderScrollBorders(ctx) {
    const { palette, canvas } = GameConfig;
    const w = this.width;
    const h = this.height;
    const m = canvas.frameMargin;
    const inner = canvas.innerMargin;

    // Outer bronze border
    ctx.strokeStyle = palette.antiqueBronze;
    ctx.lineWidth = 3;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);

    // Inner ink rule
    ctx.strokeStyle = palette.inkBlack;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);

    // Left and right scroll roller rods
    const rodWidth = 10;
    for (const rx of [m - 6, w - m - 4]) {
      ctx.fillStyle = palette.mutedBrown;
      ctx.fillRect(rx, m + 12, rodWidth, h - (m + 12) * 2);
      ctx.strokeStyle = palette.inkBlack;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(rx, m + 12, rodWidth, h - (m + 12) * 2);

      // Bronze end-caps
      ctx.fillStyle = palette.antiqueBronze;
      ctx.fillRect(rx - 2, m + 6, rodWidth + 4, 10);
      ctx.fillRect(rx - 2, h - m - 16, rodWidth + 4, 10);
    }

    // Calligraphy corner flourishes
    const corners = [
      [inner, inner, 1, 1],
      [w - inner, inner, -1, 1],
      [inner, h - inner, 1, -1],
      [w - inner, h - inner, -1, -1]
    ];
    ctx.strokeStyle = palette.mutedBrown;
    ctx.lineWidth = 2;
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * 24);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * 24, cy);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx + dx * 12, cy + dy * 12, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = palette.antiqueBronze;
      ctx.fill();
    }
  }

  /**
   * Renders bronze mechanical workshop brackets / pivot pedestals.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderMounts(ctx) {
    const { palette } = GameConfig;
    for (const mount of this.mounts) {
      const r = mount.radius ?? 16;
      ctx.save();
      ctx.translate(mount.x, mount.y);

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(156, 116, 56, 0.22)';
      ctx.fill();
      ctx.strokeStyle = palette.antiqueBronze;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crosshair drafting marks
      ctx.strokeStyle = palette.mutedBrown;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-r - 6, 0);
      ctx.lineTo(r + 6, 0);
      ctx.moveTo(0, -r - 6);
      ctx.lineTo(0, r + 6);
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Renders stone/ink water channels connecting basins, screws, and cisterns.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderChannels(ctx) {
    const { palette } = GameConfig;

    for (const ch of this.channels) {
      const width = ch.width ?? 22;
      const dx = ch.x2 - ch.x1;
      const dy = ch.y2 - ch.y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * (width * 0.5);
      const ny = (dx / len) * (width * 0.5);

      ctx.save();

      // Trough interior
      ctx.beginPath();
      ctx.moveTo(ch.x1 + nx, ch.y1 + ny);
      ctx.lineTo(ch.x2 + nx, ch.y2 + ny);
      ctx.lineTo(ch.x2 - nx, ch.y2 - ny);
      ctx.lineTo(ch.x1 - nx, ch.y1 - ny);
      ctx.closePath();
      ctx.fillStyle = 'rgba(43, 109, 140, 0.16)';
      ctx.fill();

      // Inked channel rails
      ctx.strokeStyle = palette.inkBlack;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ch.x1 + nx, ch.y1 + ny);
      ctx.lineTo(ch.x2 + nx, ch.y2 + ny);
      ctx.moveTo(ch.x1 - nx, ch.y1 - ny);
      ctx.lineTo(ch.x2 - nx, ch.y2 - ny);
      ctx.stroke();

      // Subtle bronze centerline guide
      ctx.strokeStyle = 'rgba(156, 116, 56, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(ch.x1, ch.y1);
      ctx.lineTo(ch.x2, ch.y2);
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Renders source basins and upper target cisterns with fill levels.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderCisterns(ctx) {
    const { palette } = GameConfig;

    for (const cistern of this.cisterns) {
      const { x, y, width, height } = cistern;
      const isTarget = cistern.type === 'target';
      const capacity = Math.max(1, cistern.capacity ?? 1);
      const filled = Math.max(0, Math.min(capacity, cistern.filled ?? 0));
      const fillRatio = filled / capacity;

      ctx.save();

      // Cistern basin body
      ctx.fillStyle = 'rgba(92, 71, 56, 0.14)';
      ctx.fillRect(x, y, width, height);

      // Water fill level
      if (fillRatio > 0) {
        const waterH = (height - 8) * fillRatio;
        const waterY = y + height - 4 - waterH;
        ctx.fillStyle = isTarget ? palette.waterBlue : 'rgba(43, 109, 140, 0.72)';
        ctx.fillRect(x + 4, waterY, width - 8, waterH);

        // Water meniscus highlight
        ctx.strokeStyle = palette.waterHighlight;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 4, waterY);
        ctx.lineTo(x + width - 4, waterY);
        ctx.stroke();
      }

      // Open-top stone & ink walls
      ctx.strokeStyle = isTarget ? palette.antiqueBronze : palette.inkBlack;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + height);
      ctx.lineTo(x + width, y + height);
      ctx.lineTo(x + width, y);
      ctx.stroke();

      // Bronze corner rivets
      ctx.fillStyle = palette.antiqueBronze;
      for (const [rx, ry] of [[x, y + height], [x + width, y + height]]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Label & fill counter
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = palette.inkBlack;
      ctx.font = 'bold 13px Georgia, "Palatino Linotype", serif';
      const label = cistern.label || (isTarget ? 'UPPER CISTERN' : 'SOURCE BASIN');
      ctx.fillText(label, x + width * 0.5, y - 8);

      if (isTarget) {
        ctx.textBaseline = 'middle';
        ctx.fillStyle = fillRatio > 0.55 ? palette.parchmentLight : palette.inkBlack;
        ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
        ctx.fillText(`${filled}/${capacity}`, x + width * 0.5, y + height * 0.5);
      }

      ctx.restore();
    }
  }
}
