/**
 * Handles keyboard and mouse input mapped to logical canvas coordinates.
 */
(function (ns) {
  'use strict';

  class InputManager {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {{ width: number, height: number }} logicalSize
     */
    constructor(canvas, logicalSize) {
      this.canvas = canvas;
      this.logicalSize = logicalSize;
      this.keys = new Set();
      this.pointer = {
        x: logicalSize.width / 2,
        y: logicalSize.height / 2,
        down: false,
        active: false
      };
      this._listeners = {};

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);
      this._onBlur = this._onBlur.bind(this);

      this.attach();
    }

    /** Bind DOM event listeners. */
    attach() {
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      window.addEventListener('pointermove', this._onPointerMove);
      window.addEventListener('pointerup', this._onPointerUp);
      window.addEventListener('pointercancel', this._onPointerUp);
      window.addEventListener('blur', this._onBlur);
    }

    /** Detach DOM event listeners cleanly. */
    detach() {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('pointercancel', this._onPointerUp);
      window.removeEventListener('blur', this._onBlur);
    }

    /**
     * Register a one-off action callback (e.g. 'pause', 'restart', 'start').
     * @param {string} eventName
     * @param {Function} callback
     */
    on(eventName, callback) {
      if (!this._listeners[eventName]) {
        this._listeners[eventName] = [];
      }
      this._listeners[eventName].push(callback);
    }

    /** Emit an internal input event. */
    _emit(eventName) {
      const callbacks = this._listeners[eventName];
      if (!callbacks) return;
      for (const cb of callbacks) {
        cb();
      }
    }

    /** Convert client pointer coordinates to logical canvas coordinates. */
    _updatePointerCoords(event) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const scaleX = this.logicalSize.width / rect.width;
      const scaleY = this.logicalSize.height / rect.height;
      this.pointer.x = Math.max(0, Math.min(this.logicalSize.width, (event.clientX - rect.left) * scaleX));
      this.pointer.y = Math.max(0, Math.min(this.logicalSize.height, (event.clientY - rect.top) * scaleY));
    }

    _onKeyDown(event) {
      const code = event.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        if (code === 'Escape' || code === 'KeyP') {
          this._emit('pause');
        } else if (code === 'KeyR') {
          this._emit('restart');
        } else if (code === 'Enter' || code === 'Space') {
          this._emit('start');
        }
      }
      this.keys.add(code);
    }

    _onKeyUp(event) {
      this.keys.delete(event.code);
    }

    _onPointerDown(event) {
      if (event.button !== 0) return;
      this._updatePointerCoords(event);
      this.pointer.down = true;
      this.pointer.active = true;
    }

    _onPointerMove(event) {
      this._updatePointerCoords(event);
    }

    _onPointerUp() {
      this.pointer.down = false;
    }

    _onBlur() {
      this.keys.clear();
      this.pointer.down = false;
    }

    /**
     * Compute normalized directional steering vector from keyboard or held pointer.
     * @param {number} originX
     * @param {number} originY
     * @returns {{ x: number, y: number, mode: string }}
     */
    getMoveVector(originX, originY) {
      let kx = 0;
      let ky = 0;

      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky += 1;

      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        return { x: kx / len, y: ky / len, mode: 'Keyboard' };
      }

      if (this.pointer.down) {
        const dx = this.pointer.x - originX;
        const dy = this.pointer.y - originY;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          return { x: dx / dist, y: dy / dist, mode: 'Mouse' };
        }
        return { x: 0, y: 0, mode: 'Mouse' };
      }

      return { x: 0, y: 0, mode: 'Idle' };
    }
  }

  ns.InputManager = InputManager;
})(window.HyphaeRush);
