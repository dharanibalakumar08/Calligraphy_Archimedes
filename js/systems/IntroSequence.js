/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Cinematic Game Introduction — Milestone 31
 *
 * Animated parchment unrolling, calligraphy title reveal, rotating
 * Archimedes screw illustration with water droplets, and smooth
 * skippable transition into the Main Menu.
 */

import { GameConfig } from '../config/GameConfig.js';
import { ArchimedesScrew } from '../entities/ArchimedesScrew.js';

export class IntroSequence {
  constructor(options = {}) {
    this.duration = options.duration ?? 5.5;
    this.elapsed = 0;
    this.completed = false;
    this._chimePlayed = false;

    this._demoScrew = new ArchimedesScrew({
      id: 'intro-screw',
      x: GameConfig.canvas.logicalWidth * 0.5,
      y: 255,
      length: 230,
      radius: 22,
      pitch: 30,
      tiltAngle: -Math.PI / 6,
      targetAngle: -Math.PI / 6
    });
  }

  reset() {
    this.elapsed = 0;
    this.completed = false;
    this._chimePlayed = false;
  }

  skip() {
    this.completed = true;
  }

  /**
   * Advances intro animation and triggers optional intro chime.
   * @param {number} dt
   * @param {import('./AudioManager.js').AudioManager} [audio]
   * @returns {boolean} True when intro has finished
   */
  update(dt, audio = null) {
    if (this.completed) return true;
    if (dt <= 0) return false;

    if (!this._chimePlayed && this.elapsed > 0.15) {
      this._chimePlayed = true;
      if (audio && typeof audio.playIntroChime === 'function') {
        audio.playIntroChime();
      }
    }

    this.elapsed += dt;
    this._demoScrew.angularVelocity = 2.6;
    this._demoScrew.update(dt);

    if (this.elapsed >= this.duration) {
      this.completed = true;
    }
    return this.completed;
  }

  /**
   * Renders the animated parchment unroll, screw illustration, and title reveal.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   */
  render(ctx, width, height) {
    const { palette, meta } = GameConfig;
    const t = Math.min(1, this.elapsed / this.duration);

    // Unroll progress (0..1 over first 1.2s)
    const unroll = Math.min(1, this.elapsed / 1.2);
    const ease = 1 - Math.pow(1 - unroll, 3);
    const halfSpan = (width * 0.5 - 32) * ease;
    const cx = width * 0.5;

    ctx.save();

    // Dark studio backdrop outside unrolling scroll
    ctx.fillStyle = '#17120e';
    ctx.fillRect(0, 0, width, height);

    // Unrolled parchment region clipped to expanding scroll width
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - halfSpan, 24, halfSpan * 2, height - 48);
    ctx.clip();

    const grad = ctx.createRadialGradient(cx, height * 0.45, 40, cx, height * 0.5, width * 0.68);
    grad.addColorStop(0, palette.parchmentLight);
    grad.addColorStop(0.7, palette.parchmentBase);
    grad.addColorStop(1, palette.parchmentEdge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle ink-stroke Archimedes screw illustration
    const screwAlpha = Math.max(0, Math.min(1, (this.elapsed - 0.5) / 0.9));
    if (screwAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = screwAlpha;
      this._demoScrew.render(ctx, { isSelected: false, isHovered: false });

      // Animated rising water droplets inside intro screw
      for (let i = 0; i < 3; i += 1) {
        const dropT = ((this.elapsed * 0.45 + i * 0.33) % 1);
        const pt = this._demoScrew.getPointAlongAxis(dropT);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = palette.waterBlue;
        ctx.fill();
        ctx.strokeStyle = palette.inkBlack;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Calligraphy title reveal
    const titleAlpha = Math.max(0, Math.min(1, (this.elapsed - 0.9) / 1.0));
    if (titleAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = titleAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = palette.inkBlack;
      ctx.font = 'bold 44px Georgia, "Palatino Linotype", serif';
      ctx.fillText(meta.title, cx, 420);

      // Animated bronze rule
      const ruleW = 220 * Math.min(1, (this.elapsed - 1.1) / 0.8);
      if (ruleW > 0) {
        ctx.strokeStyle = palette.antiqueBronze;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - ruleW, 456);
        ctx.lineTo(cx + ruleW, 456);
        ctx.stroke();
      }

      ctx.fillStyle = palette.inkSoft;
      ctx.font = 'italic 20px Georgia, "Palatino Linotype", serif';
      ctx.fillText(meta.subtitle, cx, 490);

      ctx.fillStyle = palette.mutedBrown;
      ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
      ctx.fillText(`GAME ID: ${meta.gameId} • SCROLL PARCHMENT STUDIO`, cx, 524);
      ctx.restore();
    }

    // Fade out near end of intro
    if (t > 0.85) {
      const fadeOut = (t - 0.85) / 0.15;
      ctx.fillStyle = `rgba(244, 232, 207, ${fadeOut * 0.85})`;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();

    // Moving wooden/bronze scroll rollers at left & right edges
    for (const rx of [cx - halfSpan - 6, cx + halfSpan - 6]) {
      ctx.fillStyle = palette.mutedBrown;
      ctx.fillRect(rx, 24, 12, height - 48);
      ctx.strokeStyle = palette.inkBlack;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, 24, 12, height - 48);

      ctx.fillStyle = palette.antiqueBronze;
      ctx.fillRect(rx - 2, 16, 16, 14);
      ctx.fillRect(rx - 2, height - 30, 16, 14);
    }

    // Skip prompt
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(244, 232, 207, 0.85)';
    ctx.font = '13px Georgia, "Palatino Linotype", serif';
    ctx.fillText('Skip Intro [SPACE / CLICK]', width - 48, height - 42);

    ctx.restore();
  }
}
