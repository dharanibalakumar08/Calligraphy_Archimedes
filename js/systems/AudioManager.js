/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Procedural Web Audio Manager — Milestone 27
 *
 * Synthesizes original parchment-studio mechanical, water, thermal, ink,
 * and UI sound effects using the Web Audio API with mute and volume controls.
 */

export class AudioManager {
  constructor() {
    this.muted = false;
    this.masterVolume = 0.7;
    this.effectsVolume = 0.8;
    this._ctx = null;
    this._lastScrewTickTime = 0;
    this._lastWaterLiftTime = 0;
    this._lastDeliveryTime = 0;
    this._lastInkSplashTime = 0;
    this._lastAlignmentTime = 0;
  }

  /**
   * Suspends the Web Audio context when the game pauses or loses visibility.
   */
  suspend() {
    if (this._ctx && this._ctx.state === 'running' && typeof this._ctx.suspend === 'function') {
      this._ctx.suspend().catch(() => {});
    }
  }

  /**
   * Lazily initializes the Web Audio API context on user gesture.
   * @returns {AudioContext|null}
   */
  _ensureContext() {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this._ctx) {
      this._ctx = new AudioCtx();
    }
    if (this._ctx.state === 'suspended' && typeof this._ctx.resume === 'function') {
      this._ctx.resume().catch(() => {});
    }
    return this._ctx;
  }

  /** @returns {number} Effective gain in [0, 1] */
  get effectiveGain() {
    if (this.muted) return 0;
    return Math.max(0, Math.min(1, this.masterVolume * this.effectsVolume));
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  setMasterVolume(vol) {
    this.masterVolume = Math.max(0, Math.min(1, Number(vol) || 0));
  }

  setEffectsVolume(vol) {
    this.effectsVolume = Math.max(0, Math.min(1, Number(vol) || 0));
  }

  _playTone(freqStart, freqEnd, duration, type = 'sine', gainScale = 0.25) {
    const ctx = this._ensureContext();
    const vol = this.effectiveGain * gainScale;
    if (!ctx || vol <= 0.001) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playMenuClick() {
    this._playTone(520, 680, 0.07, 'triangle', 0.18);
  }

  playIntroChime() {
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((freq, idx) => {
      setTimeout(() => this._playTone(freq, freq * 1.01, 0.35, 'sine', 0.15), idx * 140);
    });
  }

  playScrewTick(speedRatio = 0.5) {
    const nowMs = Date.now();
    if (nowMs - this._lastScrewTickTime < 160) return;
    this._lastScrewTickTime = nowMs;
    this._playTone(160 + speedRatio * 90, 110, 0.05, 'triangle', 0.1);
  }

  playWaterLift() {
    const nowMs = Date.now();
    if (nowMs - this._lastWaterLiftTime < 220) return;
    this._lastWaterLiftTime = nowMs;
    this._playTone(340, 540, 0.11, 'sine', 0.16);
  }

  playAlignmentChime() {
    const nowMs = Date.now();
    if (nowMs - this._lastAlignmentTime < 300) return;
    this._lastAlignmentTime = nowMs;
    this._playTone(587.33, 740, 0.12, 'triangle', 0.14);
  }

  playRestart() {
    this._playTone(392, 261.63, 0.14, 'triangle', 0.16);
  }

  playDelivery() {
    const nowMs = Date.now();
    if (nowMs - this._lastDeliveryTime < 140) return;
    this._lastDeliveryTime = nowMs;
    this._playTone(440, 660, 0.14, 'sine', 0.24);
    setTimeout(() => this._playTone(660, 880, 0.18, 'sine', 0.22), 70);
  }

  playThermalShift(isExpansion) {
    if (isExpansion) {
      this._playTone(220, 310, 0.22, 'sine', 0.14);
    } else {
      this._playTone(310, 210, 0.22, 'sine', 0.14);
    }
  }

  playInkSplash() {
    const nowMs = Date.now();
    if (nowMs - this._lastInkSplashTime < 180) return;
    this._lastInkSplashTime = nowMs;
    this._playTone(190, 75, 0.18, 'sawtooth', 0.22);
  }

  playWin() {
    const notes = [440, 554, 659, 880];
    notes.forEach((freq, idx) => {
      setTimeout(() => this._playTone(freq, freq * 1.02, 0.2, 'triangle', 0.22), idx * 90);
    });
  }

  playLose() {
    this._playTone(300, 150, 0.26, 'sawtooth', 0.2);
    setTimeout(() => this._playTone(210, 110, 0.3, 'sawtooth', 0.18), 140);
  }
}
