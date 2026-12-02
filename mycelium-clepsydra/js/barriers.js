/**
 * Color-coded barrier system (Red, Amber, Cyan) with animated transitions
 * and solid/hazard collision detection.
 */
(function (ns) {
  'use strict';

  const BARRIER_META = {
    red: {
      label: 'RED BARRIER',
      color: '#f43f5e',
      glow: 'rgba(244, 63, 94, 0.75)',
      core: '#ffe4e6',
      damaging: true,
      bounce: 0.72
    },
    amber: {
      label: 'AMBER BARRIER',
      color: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.72)',
      core: '#fef3c7',
      damaging: false,
      bounce: 0.85
    },
    cyan: {
      label: 'CYAN BARRIER',
      color: '#3bf4d5',
      glow: 'rgba(59, 244, 213, 0.72)',
      core: '#ecfeff',
      damaging: false,
      bounce: 0.55
    }
  };

  class BarrierSystem {
    /**
     * @param {object} config
     */
    constructor(config) {
      this.config = config;
      this.barriers = [];
      this.byId = {};
      this.elapsed = 0;
    }

    /** Load barrier definitions from a level config. */
    loadLevel(levelDef) {
      this.elapsed = 0;
      this.byId = {};
      const defs = levelDef?.barriers || [];
      this.barriers = defs.map((b, idx) => {
        const entry = {
          id: b.id || `barrier-${idx}`,
          type: b.type || 'cyan',
          x: b.x,
          y: b.y,
          width: b.width,
          height: b.height,
          cycleDuration: b.cycleDuration || 5.0,
          activeRatio: b.activeRatio !== undefined ? b.activeRatio : 0.52,
          phaseOffset: b.phaseOffset || 0,
          transitionWindow: b.transitionWindow || 0.14,
          state: 'open', // 'active' | 'warning' | 'open'
          intensity: 0,
          solid: false,
          cycleProgress: 0,
          hitFlash: 0,
          meta: BARRIER_META[b.type] || BARRIER_META.cyan
        };
        this.byId[entry.id] = entry;
        return entry;
      });
      this._evaluateStates();
    }

    /** Fast O(1) barrier lookup by id. */
    getById(id) {
      return this.byId[id] || null;
    }

    /** Advance barrier cycle timers and compute smooth animated transition states. */
    update(dt) {
      this.elapsed += dt;
      for (const b of this.barriers) {
        if (b.hitFlash > 0) {
          b.hitFlash = Math.max(0, b.hitFlash - dt * 3.0);
        }
      }
      this._evaluateStates(dt);
    }

    _evaluateStates(dt = 0) {
      for (const b of this.barriers) {
        const dur = Math.max(0.5, b.cycleDuration);
        const phase = ((this.elapsed / dur) + b.phaseOffset) % 1;
        b.cycleProgress = phase;

        const activeEnd = b.activeRatio;
        const warnStart = Math.max(activeEnd, 1 - b.transitionWindow);

        let targetIntensity = 0;
        if (phase < activeEnd) {
          b.state = 'active';
          b.solid = true;
          targetIntensity = 1;
        } else if (phase >= warnStart) {
          // Pre-activation warning pulse before locking solid
          b.state = 'warning';
          b.solid = false;
          const warnNorm = (phase - warnStart) / Math.max(0.01, 1 - warnStart);
          targetIntensity = 0.22 + 0.35 * warnNorm;
        } else {
          b.state = 'open';
          b.solid = false;
          targetIntensity = 0;
        }

        if (dt > 0) {
          b.intensity += (targetIntensity - b.intensity) * Math.min(1, dt * 12);
        } else {
          b.intensity = targetIntensity;
        }
      }
    }

    /**
     * Resolve collision between player pod and active barriers.
     * Returns collision event info if player hit a solid barrier.
     */
    resolveCollisions(player, gateSystem) {
      for (const b of this.barriers) {
        if (!b.solid) continue;

        const nearestX = Math.max(b.x, Math.min(player.x, b.x + b.width));
        const nearestY = Math.max(b.y, Math.min(player.y, b.y + b.height));
        const dx = player.x - nearestX;
        const dy = player.y - nearestY;
        const distSq = dx * dx + dy * dy;

        if (distSq >= player.radius * player.radius) continue;

        const dist = Math.sqrt(distSq);
        let nx = 0;
        let ny = -1;
        if (dist > 0.0001) {
          nx = dx / dist;
          ny = dy / dist;
        } else {
          const leftPen = player.x - b.x;
          const rightPen = b.x + b.width - player.x;
          const topPen = player.y - b.y;
          const botPen = b.y + b.height - player.y;
          const minPen = Math.min(leftPen, rightPen, topPen, botPen);
          if (minPen === leftPen) { nx = -1; ny = 0; }
          else if (minPen === rightPen) { nx = 1; ny = 0; }
          else if (minPen === topPen) { nx = 0; ny = -1; }
          else { nx = 0; ny = 1; }
        }

        const overlap = player.radius - dist;
        player.x += nx * (overlap + 2);
        player.y += ny * (overlap + 2);

        const dot = player.vx * nx + player.vy * ny;
        if (dot < 0) {
          player.vx -= (1 + b.meta.bounce) * dot * nx;
          player.vy -= (1 + b.meta.bounce) * dot * ny;
        }

        const wasFlashing = b.hitFlash > 0.25;
        b.hitFlash = 1;

        if (gateSystem) {
          const center = { x: b.x + b.width * 0.5, y: b.y + b.height * 0.5 };
          if (b.meta.damaging) {
            if (gateSystem.invulnTimer <= 0 && typeof gateSystem.applyTimePenalty === 'function') {
              gateSystem.applyTimePenalty(3.0);
            }
            gateSystem._applyMistakePenalty(
              'Red Barrier shock (-3.0s)! Wait for the red plasma beam to drop.',
              center,
              'RED BARRIER! -1 / -3s'
            );
            if (gateSystem.outcome) return gateSystem.outcome;
          } else if (!wasFlashing) {
            if (b.type === 'amber' && typeof gateSystem.applyTimePenalty === 'function') {
              gateSystem.applyTimePenalty(1.5);
            }
            gateSystem.pushFeedback(
              b.type === 'amber'
                ? `${b.meta.label} rebound (-1.5s)! Time your dash during its open phase.`
                : `${b.meta.label} active — time your dash during its open phase!`,
              'warn',
              center,
              b.type === 'amber' ? 'AMBER -1.5s' : `${b.type.toUpperCase()} SEALED`
            );
          }
        }
      }
      return null;
    }
  }

  ns.BarrierSystem = BarrierSystem;
  ns.BARRIER_META = BARRIER_META;
})(window.HyphaeRush);
