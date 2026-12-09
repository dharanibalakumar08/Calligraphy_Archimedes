/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Gameplay HUD & Player Experience Renderer — Milestone 26
 *
 * Renders the parchment-themed studio HUD: level header, cistern progress bar,
 * parcel telemetry, screw rotation & alignment feedback, thermal phase gauge,
 * hazard obstruction warnings, and interactive tutorial guidance.
 */

import { GameConfig } from '../config/GameConfig.js';
import { TEMPERATURE_PHASES } from '../environment/TemperatureSystem.js';
import { TRAINING_STEPS } from '../levels/Level0.js';

export class HudUI {
  /**
   * Renders the complete gameplay HUD over the parchment studio.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} params
   */
  render(ctx, params) {
    const {
      width,
      height,
      state,
      fps,
      level,
      objectiveStatus,
      selectedScrewId,
      temperature,
      elapsed
    } = params;

    const palette = GameConfig.palette;
    ctx.save();

    // Top-left parchment info plaque
    ctx.fillStyle = 'rgba(244, 232, 207, 0.86)';
    ctx.fillRect(46, 44, 470, 82);
    ctx.strokeStyle = palette.antiqueBronze;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 44, 470, 82);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.inkBlack;
    ctx.font = 'bold 18px Georgia, "Palatino Linotype", serif';
    ctx.fillText(level ? level.name : GameConfig.meta.title, 58, 62);

    // Cistern progress bar + parcel counts
    const delivered = objectiveStatus.delivered;
    const required = Math.max(1, objectiveStatus.required);
    const barX = 58;
    const barY = 78;
    const barW = 140;
    const barH = 10;

    ctx.fillStyle = 'rgba(92, 71, 56, 0.18)';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = palette.waterBlue;
    ctx.fillRect(barX, barY, barW * Math.min(1, delivered / required), barH);
    ctx.strokeStyle = palette.inkBlack;
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = palette.waterBlue;
    ctx.font = 'bold 13px Georgia, "Palatino Linotype", serif';
    ctx.fillText(
      `Cistern ${delivered}/${required} • Supply ${objectiveStatus.remainingSupply} • Active ${objectiveStatus.activeParcels} • Lost ${objectiveStatus.lostParcels}`,
      barX + barW + 10,
      83
    );

    // Selected screw rotation & alignment feedback
    if (level) {
      const activeScrew = level.screws.find((s) => s.id === selectedScrewId) || level.screws[0];
      if (activeScrew) {
        const spin = activeScrew.angularVelocity;
        const spinDir = Math.abs(spin) < 0.08 ? 'IDLE' : spin > 0 ? 'CW ↻' : 'CCW ↺';
        const alignTag = activeScrew.isAligned ? '✓ ALIGNED' : '✕ MISALIGNED (W/S)';
        ctx.fillStyle = activeScrew.isAligned ? palette.inkSoft : '#9b3d26';
        ctx.font = 'bold 13px Georgia, "Palatino Linotype", serif';
        ctx.fillText(
          `${activeScrew.label} • ${spinDir} (${Math.abs(spin).toFixed(1)} rad/s) • ${alignTag}`,
          58,
          109
        );
      }
    }

    // Top-right telemetry & thermal plaque
    ctx.fillStyle = 'rgba(244, 232, 207, 0.86)';
    ctx.fillRect(width - 336, 44, 290, 74);
    ctx.strokeStyle = palette.antiqueBronze;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width - 336, 44, 290, 74);

    ctx.textAlign = 'right';
    ctx.fillStyle = palette.mutedBrown;
    ctx.font = '13px Georgia, "Palatino Linotype", serif';
    const fpsText = fps > 0 ? `${fps} FPS` : 'Stabilizing…';
    ctx.fillText(`STATE: ${state} • ${fpsText}`, width - 58, 60);

    if (temperature && temperature.enabled) {
      const tempInfo = temperature.getDisplayData();
      const phaseSymbol =
        tempInfo.phase === TEMPERATURE_PHASES.EXPANSION
          ? '▲'
          : tempInfo.phase === TEMPERATURE_PHASES.CONTRACTION
            ? '▼'
            : '◆';
      ctx.fillStyle =
        tempInfo.phase === TEMPERATURE_PHASES.EXPANSION
          ? '#b85c24'
          : tempInfo.phase === TEMPERATURE_PHASES.CONTRACTION
            ? palette.waterBlue
            : palette.mutedBrown;
      ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
      ctx.fillText(`${phaseSymbol} ${tempInfo.celsius}°C • ${tempInfo.label}`, width - 58, 82);

      const tBarW = 160;
      const tBarH = 7;
      const tBarX = width - 58 - tBarW;
      const tBarY = 98;
      ctx.fillStyle = 'rgba(92, 71, 56, 0.2)';
      ctx.fillRect(tBarX, tBarY, tBarW, tBarH);
      const norm = (tempInfo.value + 1) * 0.5;
      ctx.fillStyle = tempInfo.value >= 0 ? '#b85c24' : palette.waterBlue;
      ctx.fillRect(tBarX, tBarY, tBarW * norm, tBarH);
      ctx.strokeStyle = palette.inkBlack;
      ctx.lineWidth = 1;
      ctx.strokeRect(tBarX, tBarY, tBarW, tBarH);
    } else {
      ctx.fillStyle = palette.mutedBrown;
      ctx.font = '13px Georgia, "Palatino Linotype", serif';
      ctx.fillText('◆ 25°C • Stable Studio', width - 58, 84);
    }

    // Hazard obstruction warning pill (accessible icon + text)
    if (level && level.hazards && level.hazards.some((h) => h.isObstructing || h.hitFlash > 0.1)) {
      ctx.save();
      const warnW = 280;
      const warnH = 28;
      const warnX = (width - warnW) * 0.5;
      const warnY = 48;
      ctx.fillStyle = 'rgba(155, 61, 38, 0.92)';
      ctx.fillRect(warnX, warnY, warnW, warnH);
      ctx.strokeStyle = palette.parchmentLight;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(warnX, warnY, warnW, warnH);

      ctx.textAlign = 'center';
      ctx.fillStyle = palette.parchmentLight;
      ctx.font = 'bold 13px Georgia, "Palatino Linotype", serif';
      ctx.fillText('⚠ INK OBSTRUCTION ON ROUTE', width * 0.5, warnY + 14);
      ctx.restore();
    }

    // Tutorial guidance banner & highlight ring (Level 0)
    if (level && level.isTutorial && typeof level.tutorialStepIndex === 'number') {
      const stepIdx = Math.min(level.tutorialStepIndex, TRAINING_STEPS.length - 1);
      const step = TRAINING_STEPS[stepIdx];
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

        const boxW = 720;
        const boxH = 74;
        const boxX = (width - boxW) * 0.5;
        const boxY = 128;
        ctx.fillStyle = 'rgba(244, 232, 207, 0.96)';
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeStyle = palette.waterBlue;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        // Progress dots
        const dotStartX = boxX + 24;
        for (let d = 0; d < TRAINING_STEPS.length; d += 1) {
          ctx.beginPath();
          ctx.arc(dotStartX + d * 14, boxY + 18, 4, 0, Math.PI * 2);
          ctx.fillStyle = d <= stepIdx ? palette.waterBlue : 'rgba(92, 71, 56, 0.25)';
          ctx.fill();
        }

        // Keycap badge
        if (step.keyHint) {
          const pillW = 148;
          ctx.fillStyle = palette.antiqueBronze;
          ctx.fillRect(boxX + boxW - pillW - 14, boxY + 8, pillW, 20);
          ctx.textAlign = 'center';
          ctx.fillStyle = palette.parchmentLight;
          ctx.font = 'bold 11px Georgia, "Palatino Linotype", serif';
          ctx.fillText(step.keyHint, boxX + boxW - pillW * 0.5 - 14, boxY + 18);
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = palette.waterBlue;
        ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
        ctx.fillText(`${step.title} (${stepIdx + 1}/${TRAINING_STEPS.length})`, width * 0.5, boxY + 18);

        ctx.fillStyle = palette.inkBlack;
        ctx.font = '13px Georgia, "Palatino Linotype", serif';
        ctx.fillText(step.instruction, width * 0.5, boxY + 46);

        ctx.fillStyle = palette.mutedBrown;
        ctx.font = 'italic 11px Georgia, "Palatino Linotype", serif';
        ctx.fillText('Tip: Press R anytime to restart training', width * 0.5, boxY + 63);
      }
    }

    // Bottom objective & controls strip
    if (level) {
      ctx.textAlign = 'center';
      ctx.fillStyle = palette.inkSoft;
      ctx.font = 'italic 14px Georgia, "Palatino Linotype", serif';
      ctx.fillText(level.objectiveText, width * 0.5, height - 66);

      ctx.fillStyle = palette.mutedBrown;
      ctx.font = '12px Georgia, "Palatino Linotype", serif';
      ctx.fillText(
        'Controls: [Click/Tab] Select Screw • [A/D or ←/→] Rotate • [W/S or ↑/↓] Align • [P] Pause • [R] Restart',
        width * 0.5,
        height - 46
      );
    }

    ctx.restore();
  }
}
