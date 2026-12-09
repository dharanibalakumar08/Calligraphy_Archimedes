/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Canvas Rendering Engine — Milestone 02
 *
 * Manages the logical 1280x720 coordinate system, DPR-aware responsive scaling,
 * clamped delta-time animation loop, and frame update/render lifecycle.
 */

export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Object} [options]
   * @param {number} [options.logicalWidth=1280]
   * @param {number} [options.logicalHeight=720]
   * @param {number} [options.maxDeltaSeconds=0.05]
   * @param {number} [options.maxPixelRatio=2]
   */
  constructor(canvas, options = {}) {
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('Renderer requires a valid HTMLCanvasElement.');
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Renderer could not acquire a 2D rendering context.');
    }

    this.canvas = canvas;
    this.ctx = ctx;

    this.logicalWidth = options.logicalWidth ?? 1280;
    this.logicalHeight = options.logicalHeight ?? 720;
    this.maxDeltaSeconds = options.maxDeltaSeconds ?? 0.05;
    this.maxPixelRatio = options.maxPixelRatio ?? 2;

    this.pixelRatio = 1;
    this.displayWidth = this.logicalWidth;
    this.displayHeight = this.logicalHeight;

    this._running = false;
    this._rafId = null;
    this._lastTimestamp = 0;
    this._elapsedTime = 0;
    this._frameCount = 0;
    this._fps = 0;
    this._fpsAccumulator = 0;
    this._fpsFrames = 0;

    this._onUpdate = null;
    this._onRender = null;

    this._boundFrame = this._frame.bind(this);
    this._boundResize = this.resize.bind(this);
    this._boundVisibility = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        this._lastTimestamp = 0;
      }
    };

    this.resize();
  }

  /**
   * Registers the update and render callbacks for the animation loop.
   * @param {(dt: number, elapsed: number) => void} onUpdate
   * @param {(ctx: CanvasRenderingContext2D, dt: number, elapsed: number) => void} onRender
   */
  setCallbacks(onUpdate, onRender) {
    this._onUpdate = typeof onUpdate === 'function' ? onUpdate : null;
    this._onRender = typeof onRender === 'function' ? onRender : null;
  }

  /**
   * Synchronizes the canvas backing buffer with container size and devicePixelRatio,
   * preserving the logical 1280x720 coordinate system.
   */
  resize() {
    const dpr = typeof window !== 'undefined' && window.devicePixelRatio
      ? Math.min(window.devicePixelRatio, this.maxPixelRatio)
      : 1;

    this.pixelRatio = dpr;

    const rect = typeof this.canvas.getBoundingClientRect === 'function'
      ? this.canvas.getBoundingClientRect()
      : null;

    this.displayWidth = rect && rect.width > 0 ? rect.width : this.logicalWidth;
    this.displayHeight = rect && rect.height > 0 ? rect.height : this.logicalHeight;

    const targetWidth = Math.round(this.logicalWidth * dpr);
    const targetHeight = Math.round(this.logicalHeight * dpr);

    if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
      this.canvas.width = targetWidth;
      this.canvas.height = targetHeight;
    }
  }

  /**
   * Converts client/page coordinates into logical canvas coordinates (0..logicalWidth, 0..logicalHeight).
   * @param {number} clientX
   * @param {number} clientY
   * @returns {{ x: number, y: number }}
   */
  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const width = rect.width > 0 ? rect.width : this.logicalWidth;
    const height = rect.height > 0 ? rect.height : this.logicalHeight;

    return {
      x: ((clientX - rect.left) / width) * this.logicalWidth,
      y: ((clientY - rect.top) / height) * this.logicalHeight
    };
  }

  /**
   * Starts the requestAnimationFrame rendering loop and resize listener.
   */
  start() {
    if (this._running) {
      return;
    }

    this._running = true;
    this._lastTimestamp = 0;

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', this._boundResize);
    }
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', this._boundVisibility);
    }

    this.resize();
    this._rafId = window.requestAnimationFrame(this._boundFrame);
  }

  /**
   * Stops the rendering loop and removes the resize listener.
   */
  stop() {
    if (!this._running) {
      return;
    }

    this._running = false;
    if (this._rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', this._boundResize);
    }
    if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
      document.removeEventListener('visibilitychange', this._boundVisibility);
    }
  }

  /**
   * Clears the logical canvas and applies the DPR scaling transform.
   */
  beginFrame() {
    this.ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    this.ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  /**
   * Executes a single frame step with clamped delta-time.
   * @param {number} timestamp
   */
  _frame(timestamp) {
    if (!this._running) {
      return;
    }

    if (this._lastTimestamp === 0) {
      this._lastTimestamp = timestamp;
    }

    const rawDt = Math.max(0, (timestamp - this._lastTimestamp) / 1000);
    const dt = Math.min(rawDt, this.maxDeltaSeconds);
    this._lastTimestamp = timestamp;
    this._elapsedTime += dt;
    this._frameCount += 1;

    this._fpsAccumulator += rawDt;
    this._fpsFrames += 1;
    if (this._fpsAccumulator >= 0.5) {
      this._fps = Math.round(this._fpsFrames / this._fpsAccumulator);
      this._fpsAccumulator = 0;
      this._fpsFrames = 0;
    }

    if (this._onUpdate) {
      this._onUpdate(dt, this._elapsedTime);
    }

    this.beginFrame();

    if (this._onRender) {
      this._onRender(this.ctx, dt, this._elapsedTime);
    }

    this._rafId = window.requestAnimationFrame(this._boundFrame);
  }

  /** @returns {boolean} */
  get isRunning() {
    return this._running;
  }

  /** @returns {number} */
  get fps() {
    return this._fps;
  }

  /** @returns {number} */
  get elapsedTime() {
    return this._elapsedTime;
  }

  /** @returns {number} */
  get frameCount() {
    return this._frameCount;
  }
}
