/**
 * Player spore-pod racer entity with smooth acceleration, wall containment, and glowing trail.
 */
(function (ns) {
  'use strict';

  class Player {
    /**
     * @param {number} startX
     * @param {number} startY
     * @param {object} config
     */
    constructor(startX, startY, config) {
      this.startX = startX;
      this.startY = startY;
      this.cfg = config.PLAYER;
      this.reset();
    }

    /** Reset player position, velocity, and visual trail. */
    reset() {
      this.x = this.startX;
      this.y = this.startY;
      this.vx = 0;
      this.vy = 0;
      this.angle = 0;
      this.radius = this.cfg.RADIUS;
      this.pulsePhase = 0;
      this.trail = [];
      this.inputMode = 'Idle';
    }

    /**
     * Advance player physics and bounds checking for one frame.
     * @param {number} dt
     * @param {InputManager} input
     * @param {{ width: number, height: number }} bounds
     */
    update(dt, input, bounds) {
      const move = input.getMoveVector(this.x, this.y);
      this.inputMode = move.mode;

      this.vx += move.x * this.cfg.ACCEL * dt;
      this.vy += move.y * this.cfg.ACCEL * dt;

      // Frame-rate independent damping
      const damping = Math.pow(this.cfg.FRICTION, dt * 60);
      this.vx *= damping;
      this.vy *= damping;

      const speed = Math.hypot(this.vx, this.vy);
      if (speed > this.cfg.MAX_SPEED) {
        const scale = this.cfg.MAX_SPEED / speed;
        this.vx *= scale;
        this.vy *= scale;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Clamp to underground cavern walls with soft bounce
      const margin = this.radius + 18;
      if (this.x < margin) {
        this.x = margin;
        this.vx = Math.max(0, -this.vx * 0.35);
      } else if (this.x > bounds.width - margin) {
        this.x = bounds.width - margin;
        this.vx = Math.min(0, -this.vx * 0.35);
      }

      if (this.y < margin) {
        this.y = margin;
        this.vy = Math.max(0, -this.vy * 0.35);
      } else if (this.y > bounds.height - margin) {
        this.y = bounds.height - margin;
        this.vy = Math.min(0, -this.vy * 0.35);
      }

      if (speed > 12) {
        this.angle = Math.atan2(this.vy, this.vx);
      }

      this.pulsePhase += dt * 5.2;
      this._recordTrail(speed);
    }

    /** Store recent positions for bioluminescent hypha wake. */
    _recordTrail(speed) {
      if (speed > 18 || this.trail.length === 0) {
        this.trail.push({ x: this.x, y: this.y, life: 1 });
      }
      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].life -= 0.045;
        if (this.trail[i].life <= 0) {
          this.trail.splice(i, 1);
        }
      }
      if (this.trail.length > this.cfg.TRAIL_MAX) {
        this.trail.shift();
      }
    }

    /** Current scalar speed in px/s. */
    getSpeed() {
      return Math.round(Math.hypot(this.vx, this.vy));
    }
  }

  ns.Player = Player;
})(window.HyphaeRush);
