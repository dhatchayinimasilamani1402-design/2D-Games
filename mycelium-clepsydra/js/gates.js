/**
 * Interactive gate logic, dormant spore dead-ends, collision detection,
 * gate timing stability, mistake feedback popups, and win/lose conditions.
 */
(function (ns) {
  'use strict';

  class GateAndHazardSystem {
    /**
     * @param {object} config
     * @param {Environment} environment
     */
    constructor(config, environment) {
      this.config = config;
      this.env = environment;
      this.levelDef = null;
      this.reset();
    }

    /** Load gate & dead-end geometry from a level definition. */
    loadLevel(levelDef) {
      this.levelDef = levelDef || null;
      this.reset();
    }

    /** Reset gate state, spore dead-ends, player vitality, and feedback state. */
    reset() {
      const gateDef = this.levelDef?.gate || { x: 480, y: 478, width: 96, height: 54 };
      this.gate = {
        x: gateDef.x,
        y: gateDef.y,
        width: gateDef.width,
        height: gateDef.height,
        open: false,
        openProgress: 0,
        lockedFlash: 0,
        stability: 0
      };

      const deadEndDef = this.levelDef?.deadEnds || [
        { id: 'deadend-west', x: 105, y: 320, radius: 26, pulse: 0.0 },
        { id: 'deadend-east', x: 855, y: 320, radius: 26, pulse: 1.7 },
        { id: 'deadend-top', x: 480, y: 92, radius: 24, pulse: 3.1 }
      ];
      this.deadEnds = deadEndDef.map((d) => ({ ...d, hitFlash: 0 }));

      this.vitality = this.config.PLAYER.MAX_VITALITY;
      this.invulnTimer = 0;
      this.mistakes = 0;
      this.overflowWarned = {};
      this.emptyWarned = {};
      this.wasGateOpen = false;

      const count = this.env.vessels.length;
      this.feedback = {
        text: count > 2
          ? 'Split Mycelium: Balance all 3 vessels across both lanes to unlock the Gate!'
          : 'Balance Vessel A & Vessel B water levels to unlock the Gate.',
        tone: 'info',
        timer: 4.5
      };
      this.screenFlash = { color: 'rgba(244, 63, 94, 0)', alpha: 0 };
      this.popups = [];
      this.outcome = null;
    }

    /** Trigger a HUD feedback banner and optional screen-edge flash + floating popup. */
    pushFeedback(text, tone, popupPos = null, popupLabel = null) {
      this.feedback = { text, tone, timer: 2.8 };
      if (tone === 'danger') {
        this.screenFlash = { color: 'rgba(244, 63, 94, 0.36)', alpha: 1 };
      } else if (tone === 'warn') {
        this.screenFlash = { color: 'rgba(245, 158, 11, 0.28)', alpha: 1 };
      } else if (tone === 'success') {
        this.screenFlash = { color: 'rgba(74, 222, 128, 0.22)', alpha: 1 };
      }
      if (popupPos && popupLabel) {
        this.popups.push({
          x: popupPos.x,
          y: popupPos.y - 14,
          text: popupLabel,
          tone,
          life: 1.15
        });
      }
    }

    /** Force a timeout defeat when level countdown reaches zero. */
    triggerTimeOut() {
      if (this.outcome) return this.outcome;
      this.outcome = {
        result: 'lost',
        reason: 'Time expired! The underground fungal canopy sealed before you reached the Gate.'
      };
      return this.outcome;
    }

    /** Resolve circle vs axis-aligned rectangle collision; returns true if overlapped. */
    _resolveCircleRect(player, rx, ry, rw, rh, bounce = 0.45) {
      const nearestX = Math.max(rx, Math.min(player.x, rx + rw));
      const nearestY = Math.max(ry, Math.min(player.y, ry + rh));
      const dx = player.x - nearestX;
      const dy = player.y - nearestY;
      const distSq = dx * dx + dy * dy;

      if (distSq >= player.radius * player.radius) return false;

      const dist = Math.sqrt(distSq);
      let nx = 0;
      let ny = -1;
      if (dist > 0.0001) {
        nx = dx / dist;
        ny = dy / dist;
      } else {
        const leftPen = player.x - rx;
        const rightPen = rx + rw - player.x;
        const topPen = player.y - ry;
        const botPen = ry + rh - player.y;
        const minPen = Math.min(leftPen, rightPen, topPen, botPen);
        if (minPen === leftPen) { nx = -1; ny = 0; }
        else if (minPen === rightPen) { nx = 1; ny = 0; }
        else if (minPen === topPen) { nx = 0; ny = -1; }
        else { nx = 0; ny = 1; }
      }

      const overlap = player.radius - dist;
      player.x += nx * overlap;
      player.y += ny * overlap;

      const dot = player.vx * nx + player.vy * ny;
      if (dot < 0) {
        player.vx -= (1 + bounce) * dot * nx;
        player.vy -= (1 + bounce) * dot * ny;
      }
      return true;
    }

    /**
     * Update gate open condition, stability margin, vessel warnings, collisions, and win/lose checks.
     * @returns {{ result: string, reason: string } | null}
     */
    update(dt, player) {
      if (this.outcome) return this.outcome;

      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }
      if (this.gate.lockedFlash > 0) {
        this.gate.lockedFlash = Math.max(0, this.gate.lockedFlash - dt * 2.5);
      }
      if (this.feedback.timer > 0) {
        this.feedback.timer = Math.max(0, this.feedback.timer - dt);
      }
      if (this.screenFlash.alpha > 0) {
        this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * 2.4);
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.y -= 26 * dt;
        p.life -= dt;
        if (p.life <= 0) this.popups.splice(i, 1);
      }

      // 1. Gate opens ONLY when all vessel levels match their targets
      const allMatched = this.env.vessels.every((v) => v.matched);
      this.gate.open = allMatched;
      const targetProgress = allMatched ? 1 : 0;
      this.gate.openProgress += (targetProgress - this.gate.openProgress) * Math.min(1, dt * 8);

      // Compute gate balance stability (1 = dead-center target, 0 = at edge of tolerance)
      const tol = this.config.WATER.TARGET_TOLERANCE;
      let minStability = 1;
      for (const v of this.env.vessels) {
        const ratio = Math.max(0, 1 - Math.abs(v.fill - v.target) / tol);
        minStability = Math.min(minStability, ratio);
      }
      this.gate.stability = allMatched ? minStability : 0;

      if (allMatched && !this.wasGateOpen) {
        this.pushFeedback(
          'Vessels balanced! The Mycelial Gate is OPEN — enter before water levels drift!',
          'success',
          { x: this.gate.x, y: this.gate.y - 20 },
          'GATE OPEN!'
        );
      } else if (!allMatched && this.wasGateOpen) {
        this.pushFeedback(
          'Water balance lost — the Mycelial Gate has sealed!',
          'warn',
          { x: this.gate.x, y: this.gate.y - 20 },
          'GATE SEALED'
        );
      }
      this.wasGateOpen = allMatched;

      // 2. Vessel extreme mistake warnings (overflow or empty)
      for (let i = 0; i < this.env.vessels.length; i++) {
        const v = this.env.vessels[i];
        if (v.fill >= 0.985) {
          if (!this.overflowWarned[i]) {
            this.overflowWarned[i] = true;
            this.mistakes += 1;
            this.pushFeedback(
              `${v.label} overflowing! Decrease siphon flow.`,
              'warn',
              { x: v.x, y: v.y - v.height * 0.5 },
              'OVERFLOW!'
            );
          }
        } else if (v.fill < 0.92) {
          this.overflowWarned[i] = false;
        }

        if (v.fill <= 0.015) {
          if (!this.emptyWarned[i]) {
            this.emptyWarned[i] = true;
            this.mistakes += 1;
            this.pushFeedback(
              `${v.label} ran dry! Increase siphon flow.`,
              'warn',
              { x: v.x, y: v.y - v.height * 0.5 },
              'DRY VESSEL!'
            );
          }
        } else if (v.fill > 0.08) {
          this.emptyWarned[i] = false;
        }
      }

      // 3. Solid collision with Lane Walls (dual-lane dividers, shelves, pillars)
      for (const wall of this.env.laneWalls) {
        this._resolveCircleRect(player, wall.x, wall.y, wall.width, wall.height, 0.3);
      }

      // 4. Solid collision with glass Water Vessels
      for (const v of this.env.vessels) {
        this._resolveCircleRect(
          player,
          v.x - v.width * 0.5,
          v.y - v.height * 0.5,
          v.width,
          v.height,
          0.35
        );
      }

      // 4. Collision with Dormant Spore Dead-Ends
      for (const spore of this.deadEnds) {
        spore.pulse += dt * 2.6;
        if (spore.hitFlash > 0) {
          spore.hitFlash = Math.max(0, spore.hitFlash - dt * 2.5);
        }
        const dx = player.x - spore.x;
        const dy = player.y - spore.y;
        const dist = Math.hypot(dx, dy);
        const minDist = player.radius + spore.radius;

        if (dist < minDist) {
          const nx = dist > 0.001 ? dx / dist : 0;
          const ny = dist > 0.001 ? dy / dist : 1;
          const overlap = minDist - dist;
          player.x += nx * (overlap + 4);
          player.y += ny * (overlap + 4);
          player.vx = nx * 210;
          player.vy = ny * 210;
          spore.hitFlash = 1;

          if (this.invulnTimer <= 0) {
            this.vitality = Math.max(0, this.vitality - 1);
            this.mistakes += 1;
            this.invulnTimer = this.config.PLAYER.INVULN_DURATION;
            this.pushFeedback(
              `Dormant Spore Dead-End hit! Vitality ${this.vitality}/${this.config.PLAYER.MAX_VITALITY}.`,
              'danger',
              { x: spore.x, y: spore.y },
              'SPORE HIT! -1'
            );

            if (this.vitality <= 0) {
              this.outcome = {
                result: 'lost',
                reason: 'Your spore-runner was overwhelmed by Dormant Spore Dead-Ends!'
              };
              return this.outcome;
            }
          }
        }
      }

      // 5. Interactive Gate collision / Win check
      const gx = this.gate.x - this.gate.width * 0.5;
      const gy = this.gate.y - this.gate.height * 0.5;
      if (!this.gate.open) {
        const hitLocked = this._resolveCircleRect(player, gx, gy, this.gate.width, this.gate.height, 0.55);
        if (hitLocked) {
          if (this.gate.lockedFlash <= 0.1) {
            this.mistakes += 1;
            this.pushFeedback(
              'Gate is sealed! Match both Vessel A and Vessel B target water levels first.',
              'warn',
              { x: this.gate.x, y: gy },
              'GATE LOCKED!'
            );
          }
          this.gate.lockedFlash = 1;
        }
      } else {
        const inGateX = player.x >= gx + 8 && player.x <= gx + this.gate.width - 8;
        const inGateY = player.y >= gy + 6 && player.y <= gy + this.gate.height - 4;
        if (inGateX && inGateY) {
          this.outcome = {
            result: 'won',
            reason: 'You balanced the water vessels and timed the Mycelial Gate!'
          };
          return this.outcome;
        }
      }

      return null;
    }
  }

  ns.GateAndHazardSystem = GateAndHazardSystem;
})(window.HyphaeRush);
