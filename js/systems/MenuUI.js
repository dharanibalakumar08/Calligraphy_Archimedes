/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Main Menu, Level Selection & Sub-Screens UI — Milestone 25
 *
 * Provides interactive parchment-styled buttons with mouse hover, click
 * hit-testing, and keyboard navigation for Main Menu, Level Selection,
 * Settings, and Credits.
 */

import { GameConfig } from '../config/GameConfig.js';
import { LEVEL_CATALOG } from '../levels/LevelManager.js';

export class MenuUI {
  constructor() {
    this.subScreen = null; // null | 'SETTINGS' | 'CREDITS' | 'PROFILE'
    this.focusedIndex = 0;
    this.hoveredAction = null;
    this._buttons = [];
    this._hoverProgress = new Map();
    this._clickPulse = 0;
    this._animTime = 0;
    this.lockedNotice = '';
    this._lockedNoticeTimer = 0;
  }

  /**
   * Advances animated hover transitions and click feedback.
   * @param {number} dt
   */
  updateAnimations(dt) {
    if (dt <= 0) return;
    this._animTime += dt;
    if (this._clickPulse > 0) {
      this._clickPulse = Math.max(0, this._clickPulse - dt * 4);
    }
    if (this._lockedNoticeTimer > 0) {
      this._lockedNoticeTimer = Math.max(0, this._lockedNoticeTimer - dt);
      if (this._lockedNoticeTimer === 0) {
        this.lockedNotice = '';
      }
    }
    for (let i = 0; i < this._buttons.length; i += 1) {
      const b = this._buttons[i];
      const target = (this.hoveredAction === b.id || i === this.focusedIndex) && b.enabled ? 1 : 0;
      const cur = this._hoverProgress.get(b.id) ?? 0;
      const next = cur + (target - cur) * Math.min(1, dt * 12);
      this._hoverProgress.set(b.id, next);
    }
  }

  /**
   * Computes interactive button rectangles for the current menu or pause view.
   * @param {number} width
   * @param {number} height
   * @param {string} view - 'MENU' | 'LEVEL_SELECT' | 'PAUSED'
   * @param {import('../levels/LevelManager.js').LevelManager} levelManager
   * @param {Object} [settingsState]
   * @returns {Array<Object>}
   */
  getButtons(width, height, view, levelManager, settingsState = null) {
    if (this.subScreen === 'SETTINGS') {
      const s = settingsState || {
        muted: false,
        masterVolume: 0.7,
        effectsVolume: 0.8,
        reducedMotion: false,
        showGrid: true
      };
      const btnW = 360;
      const startY = 278;
      const gap = 8;
      const items = [
        { id: 'toggle-sound', label: `Sound Effects: ${s.muted ? 'OFF (Muted)' : 'ON'}` },
        { id: 'master-slider', label: `Master Volume: ${Math.round(s.masterVolume * 100)}%`, sliderValue: s.masterVolume },
        { id: 'effects-slider', label: `Effects Volume: ${Math.round(s.effectsVolume * 100)}%`, sliderValue: s.effectsVolume },
        { id: 'toggle-motion', label: `Animations: ${s.reducedMotion ? 'Reduced' : 'Full'}` },
        { id: 'toggle-grid', label: `Drafting Grid: ${s.showGrid ? 'Visible' : 'Hidden'}` },
        { id: 'restore-defaults', label: 'Restore Default Settings' },
        { id: 'close-subscreen', label: 'Save & Back to Menu' }
      ];
      return items.map((item, idx) => ({
        ...item,
        x: width * 0.5 - btnW * 0.5,
        y: startY + idx * (36 + gap),
        w: btnW,
        h: 36,
        enabled: true
      }));
    }

    if (this.subScreen === 'PROFILE') {
      return [
        {
          id: 'cycle-name',
          label: 'Change Studio Title',
          x: width * 0.5 - 260,
          y: height - 150,
          w: 165,
          h: 42,
          enabled: true
        },
        {
          id: 'reset-progress',
          label: 'Reset Progress',
          x: width * 0.5 - 82,
          y: height - 150,
          w: 165,
          h: 42,
          enabled: true
        },
        {
          id: 'close-subscreen',
          label: 'Back to Menu',
          x: width * 0.5 + 95,
          y: height - 150,
          w: 165,
          h: 42,
          enabled: true
        }
      ];
    }

    if (this.subScreen === 'CREDITS') {
      return [
        {
          id: 'close-subscreen',
          label: 'Back to Menu',
          x: width * 0.5 - 110,
          y: height - 150,
          w: 220,
          h: 44,
          enabled: true
        }
      ];
    }

    if (view === 'PAUSED') {
      const items = [
        { id: 'resume', label: 'Resume Studio (P / ESC)' },
        { id: 'restart', label: 'Restart Level (R)' },
        { id: 'level-select', label: 'Campaign Scrolls (L)' },
        { id: 'main-menu', label: 'Return to Main Menu (M)' }
      ];
      const btnW = 280;
      const startY = 330;
      return items.map((item, idx) => ({
        ...item,
        x: width * 0.5 - btnW * 0.5,
        y: startY + idx * 48,
        w: btnW,
        h: 40,
        enabled: true
      }));
    }

    if (view === 'MENU') {
      const items = [
        { id: 'play', label: 'Play (Level 1)' },
        { id: 'continue', label: `Continue (Level ${levelManager.unlockedMaxIndex})` },
        { id: 'level-select', label: 'Level Selection' },
        { id: 'training', label: 'Training Studio (Level 0)' },
        { id: 'profile', label: 'Player Profile' },
        { id: 'settings', label: 'Settings' },
        { id: 'credits', label: 'Credits' }
      ];
      const btnW = 280;
      const btnH = 38;
      const startY = 304;
      const gap = 8;
      return items.map((item, idx) => ({
        ...item,
        x: width * 0.5 - btnW * 0.5,
        y: startY + idx * (btnH + gap),
        w: btnW,
        h: btnH,
        enabled: true
      }));
    }

    if (view === 'LEVEL_SELECT') {
      const cardW = 740;
      const cardH = 74;
      const startY = 172;
      const gap = 12;
      const btns = LEVEL_CATALOG.map((entry, idx) => {
        const unlocked = levelManager.isLevelUnlocked(entry.index);
        const available = levelManager.hasLevel(entry.index);
        return {
          id: `level-${entry.index}`,
          levelIndex: entry.index,
          entry,
          x: (width - cardW) * 0.5,
          y: startY + idx * (cardH + gap),
          w: cardW,
          h: cardH,
          enabled: unlocked && available
        };
      });
      btns.push({
        id: 'back-menu',
        label: 'Back to Main Menu',
        x: width * 0.5 - 120,
        y: height - 84,
        w: 240,
        h: 40,
        enabled: true
      });
      return btns;
    }

    return [];
  }

  /**
   * Updates hover state from pointer position and returns clicked action id if any.
   * @param {number} width
   * @param {number} height
   * @param {string} view
   * @param {import('../levels/LevelManager.js').LevelManager} levelManager
   * @param {import('./InputManager.js').InputManager} input
   * @returns {string|null}
   */
  handleInput(width, height, view, levelManager, input, settingsState = null) {
    this._buttons = this.getButtons(width, height, view, levelManager, settingsState);
    const px = input.pointer.x;
    const py = input.pointer.y;

    this.hoveredAction = null;
    for (let i = 0; i < this._buttons.length; i += 1) {
      const b = this._buttons[i];
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        this.hoveredAction = b.id;
        this.focusedIndex = i;
        if (input.pointer.justPressed) {
          if (b.enabled) {
            this._clickPulse = 1;
            return b.id;
          }
          if (b.entry) {
            this.lockedNotice = `Complete Level ${Math.max(1, b.entry.index - 1)} first to unlock ${b.entry.name}.`;
            this._lockedNoticeTimer = 2.6;
          }
        }
      }
    }

    if (this._buttons.length > 0) {
      const focused = this._buttons[this.focusedIndex];
      if (focused && typeof focused.sliderValue === 'number') {
        if (input.wasKeyPressed('ArrowLeft') || input.wasKeyPressed('KeyA')) {
          return `${focused.id}:dec`;
        }
        if (input.wasKeyPressed('ArrowRight') || input.wasKeyPressed('KeyD')) {
          return `${focused.id}:inc`;
        }
      }
      if (input.wasKeyPressed('ArrowDown') || input.wasKeyPressed('KeyS')) {
        this.focusedIndex = (this.focusedIndex + 1) % this._buttons.length;
      } else if (input.wasKeyPressed('ArrowUp') || input.wasKeyPressed('KeyW')) {
        this.focusedIndex = (this.focusedIndex - 1 + this._buttons.length) % this._buttons.length;
      } else if (input.wasKeyPressed('Enter')) {
        if (focused && focused.enabled) {
          this._clickPulse = 1;
          if (typeof focused.sliderValue === 'number') {
            return `${focused.id}:inc`;
          }
          return focused.id;
        }
      }
    }

    return null;
  }

  /**
   * Renders the Main Menu buttons or sub-screens (Settings / Credits).
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {import('../levels/LevelManager.js').LevelManager} levelManager
   */
  renderMenu(ctx, width, height, levelManager, settingsState = null, profileSummary = null) {
    if (this.subScreen === 'PROFILE') {
      const p = profileSummary || {
        displayName: 'Studio Apprentice',
        completedMain: 0,
        totalMain: 4,
        completionPct: 0,
        trainingCompleted: false,
        totalParcelsDelivered: 0,
        bestTimes: {}
      };
      const bestText = [1, 2, 3, 4]
        .map((i) => `L${i}: ${typeof p.bestTimes[i] === 'number' ? `${p.bestTimes[i]}s` : '--'}`)
        .join('  •  ');
      this._renderModalPanel(ctx, width, height, 'PLAYER PROFILE & PROGRESS', [
        `Studio Title: ${p.displayName}`,
        `Campaign Progress: ${p.completedMain}/${p.totalMain} Studios (${p.completionPct}%)`,
        `Training Studio: ${p.trainingCompleted ? 'Completed ✓' : 'In Progress'} • Total Parcels Delivered: ${p.totalParcelsDelivered}`,
        `Best Times — ${bestText}`
      ], 210, 320);
      this._renderButtonList(ctx, this.getButtons(width, height, 'MENU', levelManager, settingsState));
      return;
    }

    if (this.subScreen === 'SETTINGS') {
      const feedback = settingsState?.feedbackMessage || 'Controls: [Click/Tab] Select • [A/D] Rotate • [W/S] Align • [P] Pause';
      this._renderModalPanel(ctx, width, height, 'STUDIO SETTINGS & CONTROLS', [
        feedback
      ], 195, 435);
      this._renderButtonList(ctx, this.getButtons(width, height, 'MENU', levelManager, settingsState));
      return;
    }

    if (this.subScreen === 'PROFILE') {
      return [
        {
          id: 'cycle-name',
          label: 'Change Studio Title',
          x: width * 0.5 - 260,
          y: height - 150,
          w: 165,
          h: 42,
          enabled: true
        },
        {
          id: 'reset-progress',
          label: 'Reset Progress',
          x: width * 0.5 - 82,
          y: height - 150,
          w: 165,
          h: 42,
          enabled: true
        },
        {
          id: 'close-subscreen',
          label: 'Back to Menu',
          x: width * 0.5 + 95,
          y: height - 150,
          w: 165,
          h: 42,
          enabled: true
        }
      ];
    }

    if (this.subScreen === 'CREDITS') {
      this._renderModalPanel(ctx, width, height, 'CREDITS', [
        'CALLIGRAPHY ARCHIMEDES (Game ID: G1522)',
        'An Independent 2D HTML5 Canvas Physics Puzzle',
        'Design, Physics Simulation & Parchment Art — Procedural Canvas'
      ]);
      this._renderButtonList(ctx, this.getButtons(width, height, 'MENU', levelManager));
      return;
    }

    const buttons = this.getButtons(width, height, 'MENU', levelManager);
    this._renderButtonList(ctx, buttons);
  }

  /**
   * Renders the Level Selection screen with locked/unlocked/completed indicators.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {import('../levels/LevelManager.js').LevelManager} levelManager
   */
  renderLevelSelect(ctx, width, height, levelManager) {
    const { palette } = GameConfig;
    const completedMain = [1, 2, 3, 4].filter((i) => levelManager.isLevelCompleted(i)).length;
    const pct = Math.round((completedMain / 4) * 100);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = palette.inkBlack;
    ctx.font = 'bold 34px Georgia, "Palatino Linotype", serif';
    ctx.fillText('CAMPAIGN SCROLLS', width * 0.5, 86);

    ctx.fillStyle = palette.waterBlue;
    ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
    const subPrompt = this.lockedNotice
      ? `🔒 ${this.lockedNotice}`
      : `Campaign Progress: ${completedMain}/4 Studios Completed (${pct}%) • ↑/↓ + Enter or Click`;
    ctx.fillText(subPrompt, width * 0.5, 122);

    // Campaign progress bar
    const pW = 280;
    const pX = (width - pW) * 0.5;
    ctx.fillStyle = 'rgba(92, 71, 56, 0.2)';
    ctx.fillRect(pX, 140, pW, 8);
    ctx.fillStyle = palette.waterBlue;
    ctx.fillRect(pX, 140, pW * (completedMain / 4), 8);
    ctx.strokeStyle = palette.inkBlack;
    ctx.lineWidth = 1;
    ctx.strokeRect(pX, 140, pW, 8);

    const buttons = this.getButtons(width, height, 'LEVEL_SELECT', levelManager);
    for (let i = 0; i < buttons.length; i += 1) {
      const b = buttons[i];
      if (!b.entry) {
        this._renderSingleButton(ctx, b, i === this.focusedIndex);
        continue;
      }

      const entry = b.entry;
      const completed = levelManager.isLevelCompleted(entry.index);
      const isHovered = this.hoveredAction === b.id || i === this.focusedIndex;

      ctx.fillStyle = b.enabled
        ? (isHovered ? 'rgba(255, 248, 232, 0.98)' : 'rgba(244, 232, 207, 0.92)')
        : 'rgba(213, 188, 141, 0.45)';
      ctx.fillRect(b.x, b.y, b.w, b.h);

      ctx.strokeStyle = completed
        ? palette.waterBlue
        : b.enabled
          ? (isHovered ? palette.waterBlue : palette.antiqueBronze)
          : palette.mutedBrown;
      ctx.lineWidth = isHovered && b.enabled ? 3 : 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      // Distinctive miniature level illustration badge
      this._renderLevelIcon(ctx, b.x + 36, b.y + b.h * 0.5, entry.index, b.enabled);

      ctx.textAlign = 'left';
      ctx.fillStyle = b.enabled ? palette.inkBlack : palette.mutedBrown;
      ctx.font = 'bold 17px Georgia, "Palatino Linotype", serif';
      ctx.fillText(entry.name, b.x + 74, b.y + 22);

      ctx.font = '12px Georgia, "Palatino Linotype", serif';
      ctx.fillStyle = palette.inkSoft;
      ctx.fillText(entry.summary || '', b.x + 74, b.y + 42);

      ctx.font = 'bold 11px Georgia, "Palatino Linotype", serif';
      ctx.fillStyle = palette.mutedBrown;
      ctx.fillText(`Difficulty: ${entry.difficulty}`, b.x + 74, b.y + 60);

      ctx.textAlign = 'right';
      ctx.font = 'bold 13px Georgia, "Palatino Linotype", serif';
      let badge = '🔒 LOCKED';
      let badgeColor = palette.mutedBrown;
      if (completed) {
        badge = `✓ COMPLETED [KEY ${entry.index}]`;
        badgeColor = palette.waterBlue;
      } else if (b.enabled) {
        badge = `▶ PLAY [KEY ${entry.index}]`;
        badgeColor = palette.antiqueBronze;
      }
      ctx.fillStyle = badgeColor;
      ctx.fillText(badge, b.x + b.w - 20, b.y + b.h * 0.5);
    }

    ctx.restore();
  }

  _renderLevelIcon(ctx, cx, cy, levelIndex, enabled) {
    const { palette } = GameConfig;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = enabled ? palette.parchmentLight : 'rgba(213, 188, 141, 0.5)';
    ctx.fill();
    ctx.strokeStyle = enabled ? palette.antiqueBronze : palette.mutedBrown;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.strokeStyle = enabled ? palette.inkBlack : palette.mutedBrown;
    ctx.lineWidth = 2;
    if (levelIndex === 0) {
      // Spiral emblem
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 3; t += 0.3) {
        const r = 2 + t * 1.3;
        const x = Math.cos(t) * r;
        const y = Math.sin(t) * r;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (levelIndex === 1) {
      // Single diagonal screw
      ctx.beginPath();
      ctx.moveTo(-11, 10);
      ctx.lineTo(11, -10);
      ctx.stroke();
      ctx.fillStyle = palette.waterBlue;
      ctx.beginPath();
      ctx.arc(4, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (levelIndex === 2) {
      // Dual screws + thermal arc
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(-2, -2);
      ctx.moveTo(2, 2);
      ctx.lineTo(12, -8);
      ctx.stroke();
      ctx.strokeStyle = '#b85c24';
      ctx.beginPath();
      ctx.arc(0, 0, 14, -0.7, 0.7);
      ctx.stroke();
    } else if (levelIndex === 3) {
      // Ink blot + screw
      ctx.beginPath();
      ctx.moveTo(-11, 9);
      ctx.lineTo(11, -9);
      ctx.stroke();
      ctx.fillStyle = palette.inkHazard;
      ctx.beginPath();
      ctx.arc(6, 7, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Grand 3-stage crown & cistern
      ctx.strokeStyle = palette.waterBlue;
      ctx.strokeRect(-10, -6, 20, 14);
      ctx.fillStyle = palette.antiqueBronze;
      ctx.beginPath();
      ctx.arc(0, -11, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderButtonList(ctx, buttons) {
    for (let i = 0; i < buttons.length; i += 1) {
      this._renderSingleButton(ctx, buttons[i], i === this.focusedIndex);
    }
  }

  _renderSingleButton(ctx, b, isFocused) {
    const { palette } = GameConfig;
    const isHot = this.hoveredAction === b.id || isFocused;
    const anim = this._hoverProgress.get(b.id) ?? (isHot ? 1 : 0);
    const lift = anim * 2.5;
    const padX = anim * 4;

    ctx.save();
    // Subtle parchment drop shadow
    ctx.fillStyle = `rgba(30, 25, 21, ${0.12 + anim * 0.12})`;
    ctx.fillRect(b.x - padX + 3, b.y - lift + 4, b.w + padX * 2, b.h);

    ctx.fillStyle = isHot ? palette.parchmentLight : 'rgba(244, 232, 207, 0.9)';
    ctx.fillRect(b.x - padX, b.y - lift, b.w + padX * 2, b.h);

    ctx.strokeStyle = isHot ? palette.waterBlue : palette.antiqueBronze;
    ctx.lineWidth = isHot ? 2.5 : 1.8;
    ctx.strokeRect(b.x - padX, b.y - lift, b.w + padX * 2, b.h);

    // Accessible dashed keyboard-focus ring
    if (isFocused) {
      ctx.save();
      ctx.strokeStyle = palette.inkBlack;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(b.x - padX - 3, b.y - lift - 3, b.w + padX * 2 + 6, b.h + 6);
      ctx.restore();
    }

    // Bronze seal indicator on focused/hovered button
    if (anim > 0.15) {
      ctx.fillStyle = palette.waterBlue;
      ctx.beginPath();
      ctx.arc(b.x - padX + 14, b.y - lift + b.h * 0.5, 4 * anim, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isHot ? palette.waterBlue : palette.inkBlack;
    ctx.font = 'bold 15px Georgia, "Palatino Linotype", serif';
    if (typeof b.sliderValue === 'number') {
      ctx.fillText(b.label, b.x + b.w * 0.5, b.y - lift + b.h * 0.34);
      const barW = b.w - 60;
      const barX = b.x + 30;
      const barY = b.y - lift + b.h * 0.72;
      ctx.fillStyle = 'rgba(92, 71, 56, 0.22)';
      ctx.fillRect(barX, barY, barW, 5);
      ctx.fillStyle = palette.waterBlue;
      ctx.fillRect(barX, barY, barW * Math.max(0, Math.min(1, b.sliderValue)), 5);
    } else {
      ctx.fillText(b.label, b.x + b.w * 0.5, b.y - lift + b.h * 0.5);
    }
    ctx.restore();
  }

  /**
   * Renders the interactive Pause overlay with Resume, Restart, Level Select, and Menu buttons.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {import('../levels/LevelManager.js').LevelManager} levelManager
   */
  renderPauseOverlay(ctx, width, height, levelManager) {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 25, 21, 0.48)';
    ctx.fillRect(0, 0, width, height);
    this._renderModalPanel(ctx, width, height, 'STUDIO PAUSED', [
      'Simulation & temperature cycles are suspended.'
    ], 220, 340);
    this._renderButtonList(ctx, this.getButtons(width, height, 'PAUSED', levelManager));
    ctx.restore();
  }

  _renderModalPanel(ctx, width, height, heading, lines, customY = 260, customH = 260) {
    const { palette } = GameConfig;
    const boxW = 680;
    const boxH = customH;
    const boxX = (width - boxW) * 0.5;
    const boxY = customY;

    ctx.save();
    ctx.fillStyle = 'rgba(244, 232, 207, 0.96)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = palette.antiqueBronze;
    ctx.lineWidth = 3;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.inkBlack;
    ctx.font = 'bold 26px Georgia, "Palatino Linotype", serif';
    ctx.fillText(heading, width * 0.5, boxY + 46);

    ctx.fillStyle = palette.inkSoft;
    ctx.font = '16px Georgia, "Palatino Linotype", serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, width * 0.5, boxY + 106 + idx * 36);
    });
    ctx.restore();
  }
}
