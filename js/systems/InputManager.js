/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Keyboard & Mouse Input Manager — Milestone 04
 *
 * Tracks keyboard state, logical pointer coordinates, interactive object
 * selection/hovering, and screw rotation control inputs.
 */

export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {(clientX: number, clientY: number) => { x: number, y: number }} coordinateMapper
   */
  constructor(canvas, coordinateMapper) {
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('InputManager requires a valid HTMLCanvasElement.');
    }

    this.canvas = canvas;
    this._mapClientToLogical = typeof coordinateMapper === 'function'
      ? coordinateMapper
      : (x, y) => ({ x, y });

    this._keysDown = new Set();
    this._keysJustPressed = new Set();

    this.pointer = {
      x: 0,
      y: 0,
      isDown: false,
      justPressed: false,
      justReleased: false,
      button: -1,
      wheelDelta: 0,
      inside: false
    };

    this._selectables = [];
    this._hoveredId = null;
    this._selectedId = null;
    this._attached = false;

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onMouseDown = this._handleMouseDown.bind(this);
    this._onMouseUp = this._handleMouseUp.bind(this);
    this._onMouseLeave = this._handleMouseLeave.bind(this);
    this._onWheel = this._handleWheel.bind(this);
    this._onBlur = this._handleBlur.bind(this);
  }

  /**
   * Attaches DOM keyboard and mouse listeners.
   */
  attach() {
    if (this._attached) {
      return;
    }
    this._attached = true;

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);

    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    this.canvas.addEventListener('mouseleave', this._onMouseLeave);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
  }

  /**
   * Detaches all DOM listeners and resets transient state.
   */
  detach() {
    if (!this._attached) {
      return;
    }
    this._attached = false;

    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);

    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
    this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
    this.canvas.removeEventListener('wheel', this._onWheel);

    this._handleBlur();
  }

  /**
   * Registers interactive objects that can be hovered or selected by the pointer.
   * Each item may expose `containsPoint(x, y)` or `{ id, x, y, radius }`.
   * @param {Array<Object>} objects
   */
  setSelectables(objects) {
    this._selectables = Array.isArray(objects) ? objects : [];
    this._updateHover();
  }

  /** @returns {string|number|null} */
  get hoveredId() {
    return this._hoveredId;
  }

  /** @returns {string|number|null} */
  get selectedId() {
    return this._selectedId;
  }

  /**
   * Programmatically selects an interactive object by id.
   * @param {string|number|null} id
   */
  select(id) {
    this._selectedId = id ?? null;
  }

  /**
   * Returns true while a key code or key name is held down.
   * @param {string} codeOrKey
   * @returns {boolean}
   */
  isKeyDown(codeOrKey) {
    return this._keysDown.has(codeOrKey);
  }

  /**
   * Returns true only on the frame the key was pressed.
   * @param {string} codeOrKey
   * @returns {boolean}
   */
  wasKeyPressed(codeOrKey) {
    return this._keysJustPressed.has(codeOrKey);
  }

  /**
   * Computes normalized rotation direction for the selected screw:
   * -1 = anticlockwise (A / ArrowLeft / Q), +1 = clockwise (D / ArrowRight / E), 0 = idle.
   * Also incorporates mouse wheel ticks when hovering/selected.
   * @returns {number}
   */
  getRotationDirection() {
    let dir = 0;
    if (this.isKeyDown('ArrowLeft') || this.isKeyDown('KeyA') || this.isKeyDown('KeyQ')) {
      dir -= 1;
    }
    if (this.isKeyDown('ArrowRight') || this.isKeyDown('KeyD') || this.isKeyDown('KeyE')) {
      dir += 1;
    }
    if (dir === 0 && this.pointer.wheelDelta !== 0) {
      dir = this.pointer.wheelDelta > 0 ? 1 : -1;
    }
    return dir;
  }

  /**
   * Clears per-frame edge-triggered flags at the end of an update tick.
   */
  endFrame() {
    this._keysJustPressed.clear();
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
    this.pointer.wheelDelta = 0;
  }

  _updatePointerPosition(clientX, clientY) {
    const logical = this._mapClientToLogical(clientX, clientY);
    this.pointer.x = logical.x;
    this.pointer.y = logical.y;
    this.pointer.inside = true;
    this._updateHover();
  }

  _hitTest(x, y) {
    for (let i = this._selectables.length - 1; i >= 0; i -= 1) {
      const obj = this._selectables[i];
      if (!obj) {
        continue;
      }
      if (typeof obj.containsPoint === 'function') {
        if (obj.containsPoint(x, y)) {
          return obj.id ?? i;
        }
      } else if (typeof obj.x === 'number' && typeof obj.y === 'number') {
        const radius = obj.radius ?? 36;
        const dx = x - obj.x;
        const dy = y - obj.y;
        if (dx * dx + dy * dy <= radius * radius) {
          return obj.id ?? i;
        }
      }
    }
    return null;
  }

  _updateHover() {
    if (!this.pointer.inside) {
      this._hoveredId = null;
      return;
    }
    this._hoveredId = this._hitTest(this.pointer.x, this.pointer.y);
  }

  _handleKeyDown(event) {
    const code = event.code || event.key;
    if (!this._keysDown.has(code)) {
      this._keysJustPressed.add(code);
    }
    this._keysDown.add(code);

    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      if (typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
    }
  }

  _handleKeyUp(event) {
    const code = event.code || event.key;
    this._keysDown.delete(code);
  }

  _handleMouseMove(event) {
    this._updatePointerPosition(event.clientX, event.clientY);
  }

  _handleMouseDown(event) {
    this._updatePointerPosition(event.clientX, event.clientY);
    this.pointer.isDown = true;
    this.pointer.justPressed = true;
    this.pointer.button = event.button ?? 0;

    if (this.pointer.button === 0) {
      const hitId = this._hitTest(this.pointer.x, this.pointer.y);
      if (hitId !== null) {
        this._selectedId = hitId;
      }
    }
  }

  _handleMouseUp(event) {
    if (this.pointer.isDown) {
      this.pointer.isDown = false;
      this.pointer.justReleased = true;
      this.pointer.button = event.button ?? -1;
    }
  }

  _handleMouseLeave() {
    this.pointer.inside = false;
    this._hoveredId = null;
  }

  _handleWheel(event) {
    if (typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    this.pointer.wheelDelta += Math.sign(event.deltaY || 0);
  }

  _handleBlur() {
    this._keysDown.clear();
    this._keysJustPressed.clear();
    this.pointer.isDown = false;
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
    this.pointer.wheelDelta = 0;
  }
}
