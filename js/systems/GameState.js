/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Centralized Game State Management — Milestone 03
 *
 * Manages canonical game states, validated transitions, active level tracking,
 * and state-change subscriptions.
 */

export const GAME_STATES = Object.freeze({
  LOADING: 'LOADING',
  INTRO: 'INTRO',
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  TRAINING: 'TRAINING',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE'
});

const VALID_TRANSITIONS = Object.freeze({
  [GAME_STATES.LOADING]: new Set([GAME_STATES.INTRO, GAME_STATES.MENU]),
  [GAME_STATES.INTRO]: new Set([GAME_STATES.MENU]),
  [GAME_STATES.MENU]: new Set([
    GAME_STATES.LEVEL_SELECT,
    GAME_STATES.TRAINING,
    GAME_STATES.PLAYING
  ]),
  [GAME_STATES.LEVEL_SELECT]: new Set([
    GAME_STATES.MENU,
    GAME_STATES.TRAINING,
    GAME_STATES.PLAYING
  ]),
  [GAME_STATES.TRAINING]: new Set([
    GAME_STATES.PAUSED,
    GAME_STATES.WIN,
    GAME_STATES.LOSE,
    GAME_STATES.MENU,
    GAME_STATES.LEVEL_SELECT
  ]),
  [GAME_STATES.PLAYING]: new Set([
    GAME_STATES.PAUSED,
    GAME_STATES.WIN,
    GAME_STATES.LOSE,
    GAME_STATES.MENU,
    GAME_STATES.LEVEL_SELECT
  ]),
  [GAME_STATES.PAUSED]: new Set([
    GAME_STATES.PLAYING,
    GAME_STATES.TRAINING,
    GAME_STATES.MENU,
    GAME_STATES.LEVEL_SELECT
  ]),
  [GAME_STATES.WIN]: new Set([
    GAME_STATES.PLAYING,
    GAME_STATES.TRAINING,
    GAME_STATES.LEVEL_SELECT,
    GAME_STATES.MENU
  ]),
  [GAME_STATES.LOSE]: new Set([
    GAME_STATES.PLAYING,
    GAME_STATES.TRAINING,
    GAME_STATES.LEVEL_SELECT,
    GAME_STATES.MENU
  ])
});

export class GameState {
  /**
   * @param {string} [initialState=GAME_STATES.LOADING]
   */
  constructor(initialState = GAME_STATES.LOADING) {
    if (!Object.values(GAME_STATES).includes(initialState)) {
      throw new Error(`Invalid initial game state: ${initialState}`);
    }

    this._current = initialState;
    this._previous = null;
    this._activeMode = GAME_STATES.PLAYING;
    this._currentLevelIndex = 0;
    this._stateElapsed = 0;
    this._statusMessage = '';
    this._listeners = new Set();
  }

  /** @returns {string} */
  get current() {
    return this._current;
  }

  /** @returns {string|null} */
  get previous() {
    return this._previous;
  }

  /** @returns {number} */
  get currentLevelIndex() {
    return this._currentLevelIndex;
  }

  /** @returns {number} */
  get stateElapsed() {
    return this._stateElapsed;
  }

  /** @returns {string} */
  get statusMessage() {
    return this._statusMessage;
  }

  /**
   * Returns true if the game is currently in an active simulation state.
   * @returns {boolean}
   */
  get isSimulating() {
    return this._current === GAME_STATES.PLAYING || this._current === GAME_STATES.TRAINING;
  }

  /**
   * Subscribes to state transitions. Returns an unsubscribe function.
   * @param {(next: string, prev: string|null, meta: Object) => void} listener
   * @returns {() => void}
   */
  subscribe(listener) {
    if (typeof listener !== 'function') {
      throw new Error('GameState listener must be a function.');
    }
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  /**
   * Checks whether transitioning to `nextState` is permitted.
   * @param {string} nextState
   * @returns {boolean}
   */
  canTransition(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      return false;
    }
    if (nextState === this._current) {
      return true;
    }
    const allowed = VALID_TRANSITIONS[this._current];
    return Boolean(allowed && allowed.has(nextState));
  }

  /**
   * Transitions to a new game state.
   * @param {string} nextState
   * @param {Object} [meta]
   * @param {number} [meta.levelIndex]
   * @param {string} [meta.message]
   * @returns {boolean}
   */
  transition(nextState, meta = {}) {
    if (!this.canTransition(nextState)) {
      throw new Error(`Invalid state transition: ${this._current} -> ${nextState}`);
    }

    const prev = this._current;
    this._previous = prev;
    this._current = nextState;
    this._stateElapsed = 0;

    if (typeof meta.levelIndex === 'number') {
      this._currentLevelIndex = meta.levelIndex;
    }

    if (typeof meta.message === 'string') {
      this._statusMessage = meta.message;
    } else if (nextState !== prev) {
      this._statusMessage = '';
    }

    if (nextState === GAME_STATES.PLAYING || nextState === GAME_STATES.TRAINING) {
      this._activeMode = nextState;
    }

    for (const listener of this._listeners) {
      listener(nextState, prev, meta);
    }

    return true;
  }

  /**
   * Pauses or resumes the active gameplay/training session.
   * @returns {boolean}
   */
  togglePause() {
    if (this.isSimulating) {
      return this.transition(GAME_STATES.PAUSED, { message: 'Studio Paused' });
    }
    if (this._current === GAME_STATES.PAUSED) {
      return this.transition(this._activeMode);
    }
    return false;
  }

  /**
   * Advances state-local elapsed time.
   * @param {number} dt
   */
  update(dt) {
    if (dt > 0) {
      this._stateElapsed += dt;
    }
  }
}
