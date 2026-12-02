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
        active: false,
        steerSuppressed: false
      };
      this._listeners = {};

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);
      this._onWheel = this._onWheel.bind(this);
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
      this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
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
      this.canvas.removeEventListener('wheel', this._onWheel);
      window.removeEventListener('blur', this._onBlur);
    }

    /**
     * Register an input event callback.
     * @param {string} eventName
     * @param {Function} callback
     */
    on(eventName, callback) {
      if (!this._listeners[eventName]) {
        this._listeners[eventName] = [];
      }
      this._listeners[eventName].push(callback);
    }

    /** Prevent current pointer hold from steering the player pod. */
    suppressSteer() {
      this.pointer.steerSuppressed = true;
    }

    /** Emit an internal input event with optional payload. */
    _emit(eventName, payload) {
      const callbacks = this._listeners[eventName];
      if (!callbacks) return;
      for (const cb of callbacks) {
        cb(payload);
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
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        if (code === 'Escape' || code === 'KeyP') {
          this._emit('pause');
        } else if (code === 'KeyR') {
          this._emit('restart');
        } else if (code === 'Enter') {
          this._emit('start');
        } else if (code === 'Space') {
          this._emit('space');
        } else if (code === 'Tab') {
          this._emit('cycleSiphon');
        } else if (code === 'Digit1') {
          this._emit('selectSiphon', 0);
        } else if (code === 'Digit2') {
          this._emit('selectSiphon', 1);
        } else if (code === 'Digit3') {
          this._emit('selectSiphon', 2);
        } else if (code === 'Digit4') {
          this._emit('selectSiphon', 3);
        } else if (code === 'KeyF') {
          this._emit('redirectWater');
        } else if (code === 'KeyM') {
          this._emit('toggleMute');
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
      this.pointer.steerSuppressed = false;
      this._emit('pointerClick', { x: this.pointer.x, y: this.pointer.y });
    }

    _onPointerMove(event) {
      this._updatePointerCoords(event);
    }

    _onPointerUp() {
      this.pointer.down = false;
      this.pointer.steerSuppressed = false;
    }

    _onWheel(event) {
      event.preventDefault();
      this._updatePointerCoords(event);
      this._emit('wheel', {
        x: this.pointer.x,
        y: this.pointer.y,
        deltaY: event.deltaY
      });
    }

    _onBlur() {
      this.keys.clear();
      this.pointer.down = false;
      this.pointer.steerSuppressed = false;
    }

    /**
     * Held flow adjustment direction (-1 decrease, 0 idle, +1 increase) for selected siphon.
     * @returns {number}
     */
    getFlowAdjustDirection() {
      let dir = 0;
      if (this.keys.has('KeyE') || this.keys.has('Equal') || this.keys.has('NumpadAdd') || this.keys.has('BracketRight')) {
        dir += 1;
      }
      if (this.keys.has('KeyQ') || this.keys.has('Minus') || this.keys.has('NumpadSubtract') || this.keys.has('BracketLeft')) {
        dir -= 1;
      }
      return dir;
    }

    /**
     * Simultaneous multi-siphon adjustments:
     * Index 0 (Siphon 1): Z (-), X (+)
     * Index 1 (Siphon 2): C (-), V (+)
     * Index 2 (Siphon 3): B (-), N (+)
     * Index 3 (Siphon 4): , (-), . (+)
     * @returns {[number, number, number, number]}
     */
    getDualSiphonDirections() {
      let d0 = 0;
      let d1 = 0;
      let d2 = 0;
      let d3 = 0;
      if (this.keys.has('KeyX')) d0 += 1;
      if (this.keys.has('KeyZ')) d0 -= 1;
      if (this.keys.has('KeyV')) d1 += 1;
      if (this.keys.has('KeyC')) d1 -= 1;
      if (this.keys.has('KeyN')) d2 += 1;
      if (this.keys.has('KeyB')) d2 -= 1;
      if (this.keys.has('Period')) d3 += 1;
      if (this.keys.has('Comma')) d3 -= 1;
      return [d0, d1, d2, d3];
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

      if (this.pointer.down && !this.pointer.steerSuppressed) {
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
