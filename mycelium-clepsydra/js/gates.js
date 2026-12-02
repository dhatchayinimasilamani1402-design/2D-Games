/**
 * Interactive single & dual gate logic, sync timing requirements, incorrect-opening
 * failure detection, dormant spore dead-ends, collision detection, and win/lose checks.
 */
(function (ns) {
  'use strict';

  class GateAndHazardSystem {
    /**
     * @param {object} config
     * @param {Environment} environment
     */
    constructor(config, environment, sound = null) {
      this.config = config;
      this.env = environment;
      this.sound = sound;
      this.levelDef = null;
      this.reset();
    }

    /** Load gate(s) & dead-end geometry from a level definition. */
    loadLevel(levelDef) {
      this.levelDef = levelDef || null;
      this.reset();
    }

    /** Reset gate states, sync timer, spore dead-ends, vitality, and feedback state. */
    reset() {
      const defaultVesselIndices = this.env.vessels.map((_, i) => i);
      const gateDefs = this.levelDef?.gates
        ? this.levelDef.gates
        : [
            {
              id: 'gate-main',
              label: 'MYCELIAL GATE',
              shortLabel: 'G',
              ...(this.levelDef?.gate || { x: 480, y: 478, width: 96, height: 54 }),
              vesselIndices: defaultVesselIndices
            }
          ];

      this.gatesList = gateDefs.map((g) => ({
        ...g,
        vesselIndices: g.vesselIndices || defaultVesselIndices,
        requiresGateIds: g.requiresGateIds || [],
        sequenceOrder: g.sequenceOrder || null,
        prereqMet: true,
        open: false,
        breached: false,
        openProgress: 0,
        lockedFlash: 0,
        stability: 0,
        wasOpen: false
      }));

      // Keep primary `this.gate` reference for single-gate compatibility
      this.gate = this.gatesList[0];

      this.syncWindowMax = this.levelDef?.gateSyncWindow || 0;
      this.tolerance = this.levelDef?.targetTolerance || this.config.WATER.TARGET_TOLERANCE;
      this.syncTimer = 0;
      this.syncActive = false;
      this.bossStage = 1;

      const cpDef = this.levelDef?.colorPhases;
      this.colorPhase = cpDef && cpDef.enabled
        ? {
            enabled: true,
            order: cpDef.order || ['red', 'amber', 'cyan'],
            durations: cpDef.durations || { red: 3.5, amber: 2.2, cyan: 5.0 },
            current: cpDef.startPhase || 'red',
            timer: (cpDef.durations && cpDef.durations[cpDef.startPhase || 'red']) || 3.5,
            duration: (cpDef.durations && cpDef.durations[cpDef.startPhase || 'red']) || 3.5
          }
        : { enabled: false, current: 'cyan', timer: 0, duration: 1 };

      const deadEndDef = this.levelDef?.deadEnds || [
        { id: 'deadend-west', x: 105, y: 320, radius: 26, pulse: 0.0 },
        { id: 'deadend-east', x: 855, y: 320, radius: 26, pulse: 1.7 },
        { id: 'deadend-top', x: 480, y: 92, radius: 24, pulse: 3.1 }
      ];
      this.deadEnds = deadEndDef.map((d) => ({ ...d, hitFlash: 0 }));

      this.vitality = this.config.PLAYER.MAX_VITALITY;
      this.invulnTimer = 0;
      this.mistakes = 0;
      this.maxMistakes = this.levelDef?.maxMistakes || 0;
      this.extremeTimePenalty = this.levelDef?.extremeTimePenalty || 0;
      this.incorrectGateOpenings = 0;
      this.timingPenalties = 0;
      this.timePenaltyTotal = 0;
      this.pendingTimePenalty = 0;
      this.scorePenaltyTotal = 0;
      this.overflowWarned = {};
      this.emptyWarned = {};

      const hasSequential = this.gatesList.some((g) => g.requiresGateIds.length > 0);
      const seqLabels = this.gatesList.map((g) => g.shortLabel || g.label).join(' → ');
      this.feedback = {
        text: hasSequential
          ? `Sequential Gates: Match Vessels & breach ${seqLabels} within ${this.syncWindowMax}s sync!`
          : (this.gatesList.length > 1
            ? `Dual Gates: Balance each lane’s vessel to open its Gate, then breach both within ${this.syncWindowMax}s!`
            : 'Balance Vessel A & Vessel B water levels to unlock the Gate.'),
        tone: 'info',
        timer: 4.8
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
        if (this.sound) this.sound.playError();
      } else if (tone === 'warn') {
        this.screenFlash = { color: 'rgba(245, 158, 11, 0.28)', alpha: 1 };
        if (this.sound) this.sound.playError();
      } else if (tone === 'success') {
        this.screenFlash = { color: 'rgba(74, 222, 128, 0.22)', alpha: 1 };
        if (this.sound) this.sound.playGateOpen();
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

    /** Record a countdown timing penalty in seconds and optional direct score penalty. */
    applyTimePenalty(seconds, scorePoints = 0) {
      if (seconds > 0) {
        this.timingPenalties += 1;
        this.timePenaltyTotal += seconds;
        this.pendingTimePenalty += seconds;
      }
      if (scorePoints > 0) {
        this.scorePenaltyTotal += scorePoints;
      }
    }

    /** Drain pending timing penalty seconds to apply to level countdown. */
    consumePendingTimePenalty() {
      const val = this.pendingTimePenalty;
      this.pendingTimePenalty = 0;
      return val;
    }

    /** Force a timeout defeat when level countdown reaches zero. */
    triggerTimeOut() {
      if (this.outcome) return this.outcome;
      this.outcome = {
        result: 'lost',
        reason: 'Time expired! The underground fungal canopy sealed before you completed the run.'
      };
      return this.outcome;
    }

    /** Check if cumulative structural mistakes exceeded optional level cap. */
    _checkMistakeLimit() {
      if (this.outcome || this.maxMistakes <= 0) return false;
      if (this.mistakes >= this.maxMistakes) {
        this.outcome = {
          result: 'lost',
          reason: `Resonance shattered (${this.mistakes}/${this.maxMistakes} mistakes)! Overflows, barriers, or gate fouls broke the Clepsydra seal.`
        };
        return true;
      }
      return false;
    }

    /** Apply vitality penalty for hazards or incorrect gate openings. */
    _applyMistakePenalty(message, popupPos, popupLabel) {
      if (this.invulnTimer > 0) return;
      this.vitality = Math.max(0, this.vitality - 1);
      this.mistakes += 1;
      this.invulnTimer = this.config.PLAYER.INVULN_DURATION;
      this.pushFeedback(
        `${message} Vitality ${this.vitality}/${this.config.PLAYER.MAX_VITALITY}.`,
        'danger',
        popupPos,
        popupLabel
      );

      if (this.vitality <= 0) {
        this.outcome = {
          result: 'lost',
          reason: this.incorrectGateOpenings > 0
            ? 'Gate destabilized from repeated incorrect gate openings and spore hits!'
            : 'Your spore-runner was overwhelmed by Dormant Spore Dead-Ends!'
        };
        return;
      }
      this._checkMistakeLimit();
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
     * Update gate open conditions, dual-gate sync timer, collisions, and win/lose checks.
     * @returns {{ result: string, reason: string, lastGate?: object } | null}
     */
    update(dt, player) {
      if (this.outcome) return this.outcome;

      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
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

      // 0. Automatic Color Phase Cycling (Red -> Amber -> Cyan)
      if (this.colorPhase.enabled) {
        this.colorPhase.timer -= dt;
        if (this.colorPhase.timer <= 0) {
          const prevPhase = this.colorPhase.current;
          const order = this.colorPhase.order;
          const nextIdx = (order.indexOf(prevPhase) + 1) % order.length;
          const nextPhase = order[nextIdx];
          this.colorPhase.current = nextPhase;
          this.colorPhase.duration = this.colorPhase.durations[nextPhase] || 3.0;
          this.colorPhase.timer = this.colorPhase.duration;

          if (this.sound) this.sound.playPhaseChange(nextPhase);
          if (nextPhase === 'red') {
            const missedCyan = prevPhase === 'cyan' && this.gatesList.some((g) => g.vesselsMatched && !g.breached);
            this.screenFlash = { color: 'rgba(244, 63, 94, 0.24)', alpha: 0.9 };
            if (missedCyan) {
              this.applyTimePenalty(2.0);
              this.pushFeedback('Missed Cyan window! -2.0s Timing Penalty.', 'warn', { x: this.gate.x, y: this.gate.y - 24 }, 'MISSED CYAN! -2s');
            } else {
              this.pushFeedback('RED PHASE: Gate locked! Wait for Cyan phase.', 'info', { x: this.gate.x, y: this.gate.y - 24 }, 'RED PHASE');
            }
          } else if (nextPhase === 'amber') {
            this.screenFlash = { color: 'rgba(245, 158, 11, 0.24)', alpha: 0.9 };
            this.pushFeedback('AMBER PHASE: Gate warning — Cyan phase approaching!', 'info', { x: this.gate.x, y: this.gate.y - 24 }, 'AMBER WARNING');
          } else {
            this.screenFlash = { color: 'rgba(59, 244, 213, 0.26)', alpha: 0.9 };
            this.pushFeedback('CYAN PHASE: Gate accessible when vessels match!', 'info', { x: this.gate.x, y: this.gate.y - 24 }, 'CYAN PHASE!');
          }
        }
      }

      // 1. Update each independent gate's open condition, sequential prerequisites & stability
      const tol = this.tolerance;
      const phaseAllowsGate = !this.colorPhase.enabled || this.colorPhase.current === 'cyan';
      const gateById = {};
      for (const g of this.gatesList) gateById[g.id] = g;

      for (const gate of this.gatesList) {
        if (gate.lockedFlash > 0) {
          gate.lockedFlash = Math.max(0, gate.lockedFlash - dt * 2.5);
        }

        const prereqMet = gate.requiresGateIds.every((reqId) => gateById[reqId]?.breached);
        gate.prereqMet = prereqMet;

        const matchedAll = gate.vesselIndices.every((idx) => this.env.vessels[idx]?.matched);
        gate.vesselsMatched = matchedAll;
        gate.phaseState = this.colorPhase.enabled ? this.colorPhase.current : 'cyan';
        gate.open = gate.breached || (prereqMet && matchedAll && phaseAllowsGate);

        const targetProgress = gate.open ? 1 : (gate.phaseState === 'amber' && matchedAll ? 0.24 : 0);
        gate.openProgress += (targetProgress - gate.openProgress) * Math.min(1, dt * 8);

        let minStability = 1;
        for (const idx of gate.vesselIndices) {
          const v = this.env.vessels[idx];
          if (!v) continue;
          const ratio = Math.max(0, 1 - Math.abs(v.fill - v.target) / tol);
          minStability = Math.min(minStability, ratio);
        }
        gate.stability = gate.open ? minStability : 0;

        if (gate.open && !gate.wasOpen && !gate.breached) {
          this.pushFeedback(
            this.gatesList.length > 1
              ? `${gate.label} is OPEN! Enter it to lock in resonance.`
              : (this.colorPhase.enabled
                ? 'Cyan Phase + Balanced Vessels! Gate is OPEN — enter now!'
                : 'Vessels balanced! The Mycelial Gate is OPEN — enter before water levels drift!'),
            'success',
            { x: gate.x, y: gate.y - 20 },
            'GATE OPEN!'
          );
        } else if (!gate.open && gate.wasOpen && !gate.breached) {
          this.pushFeedback(
            this.colorPhase.enabled && !phaseAllowsGate
              ? `Gate locked by ${this.colorPhase.current.toUpperCase()} Phase!`
              : `${gate.label} sealed — water balance drifted out of target!`,
            'warn',
            { x: gate.x, y: gate.y - 20 },
            'GATE SEALED'
          );
        }
        gate.wasOpen = gate.open;
      }

      // 2. Dual-gate Sync Timing countdown once at least one gate (not all) is breached
      let justExpiredSync = false;
      if (this.syncActive) {
        this.syncTimer = Math.max(0, this.syncTimer - dt);
        if (this.syncTimer <= 0) {
          // Sync timing failed: reset breached gates and trigger failure penalty
          this.syncActive = false;
          justExpiredSync = true;
          for (const g of this.gatesList) {
            if (g.breached) {
              g.breached = false;
              g.lockedFlash = 1;
            }
          }
          this.bossStage = 1;
          if (this.spores && typeof this.spores.setBossStage === 'function') {
            this.spores.setBossStage(1);
          }
          this.incorrectGateOpenings += 1;
          this._applyMistakePenalty(
            'Sync window expired! Breach both gates before timing runs out!',
            { x: 480, y: 440 },
            'SYNC FAILED! -1'
          );
          if (this.outcome) return this.outcome;
        }
      }

      // 3. Vessel extreme mistake warnings (overflow or empty) + optional time/mistake limit penalty
      for (let i = 0; i < this.env.vessels.length; i++) {
        const v = this.env.vessels[i];
        if (v.fill >= 0.985) {
          if (!this.overflowWarned[i]) {
            this.overflowWarned[i] = true;
            this.mistakes += 1;
            if (this.extremeTimePenalty > 0) {
              this.applyTimePenalty(this.extremeTimePenalty);
            }
            const penTag = this.extremeTimePenalty > 0 ? ` (-${this.extremeTimePenalty}s)` : '';
            this.pushFeedback(
              `${v.label} overflowing${penTag}! Decrease siphon flow.`,
              'warn',
              { x: v.x, y: v.y - v.height * 0.5 },
              this.extremeTimePenalty > 0 ? `OVERFLOW! -${this.extremeTimePenalty}s` : 'OVERFLOW!'
            );
            if (this._checkMistakeLimit()) return this.outcome;
          }
        } else if (v.fill < 0.92) {
          this.overflowWarned[i] = false;
        }

        if (v.fill <= 0.015) {
          if (!this.emptyWarned[i]) {
            this.emptyWarned[i] = true;
            this.mistakes += 1;
            if (this.extremeTimePenalty > 0) {
              this.applyTimePenalty(this.extremeTimePenalty);
            }
            const penTag = this.extremeTimePenalty > 0 ? ` (-${this.extremeTimePenalty}s)` : '';
            this.pushFeedback(
              `${v.label} ran dry${penTag}! Increase siphon flow.`,
              'warn',
              { x: v.x, y: v.y - v.height * 0.5 },
              this.extremeTimePenalty > 0 ? `DRY VESSEL! -${this.extremeTimePenalty}s` : 'DRY VESSEL!'
            );
            if (this._checkMistakeLimit()) return this.outcome;
          }
        } else if (v.fill > 0.08) {
          this.emptyWarned[i] = false;
        }
      }

      // 4. Solid collision with Lane Walls
      for (const wall of this.env.laneWalls) {
        this._resolveCircleRect(player, wall.x, wall.y, wall.width, wall.height, 0.3);
      }

      // 5. Solid collision with glass Water Vessels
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

      // Keep player inside cavern walls after obstacle pushout
      const margin = player.radius + 18;
      player.x = Math.max(margin, Math.min(this.config.CANVAS_WIDTH - margin, player.x));
      player.y = Math.max(margin, Math.min(this.config.CANVAS_HEIGHT - margin, player.y));

      // 6. Collision with Spore Hazards (delegated to SporeHazardSystem when supplied)
      if (this.spores) {
        const sporeOutcome = this.spores.resolveCollisions(player, this);
        if (sporeOutcome) return sporeOutcome;
      } else {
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
            player.vy = ny * 215;
            spore.hitFlash = 1;

            this._applyMistakePenalty(
              'Dormant Spore Dead-End hit!',
              { x: spore.x, y: spore.y },
              'SPORE HIT! -1'
            );
            if (this.outcome) return this.outcome;
          }
        }
      }

      // 7. Interactive Gate(s) collision, incorrect-opening failure detection, & Win check
      for (const gate of this.gatesList) {
        const gx = gate.x - gate.width * 0.5;
        const gy = gate.y - gate.height * 0.5;

        if (!gate.open) {
          const hitLocked = this._resolveCircleRect(player, gx, gy, gate.width, gate.height, 0.58);
          if (hitLocked) {
            if (this.gatesList.length > 1) {
              if (this.invulnTimer <= 0) {
                this.incorrectGateOpenings += 1;
                if (!gate.prereqMet && gate.requiresGateIds.length > 0) {
                  const reqNames = gate.requiresGateIds
                    .filter((id) => !gateById[id]?.breached)
                    .map((id) => gateById[id]?.label || id)
                    .join(' & ');
                  this._applyMistakePenalty(
                    `Sequential lock! Breach ${reqNames} before ${gate.label}!`,
                    { x: gate.x, y: gy },
                    'WRONG ORDER! -1'
                  );
                } else {
                  const reqLabels = gate.vesselIndices
                    .map((idx) => this.env.vessels[idx]?.label || `Vessel ${idx + 1}`)
                    .join(' & ');
                  this._applyMistakePenalty(
                    `Incorrect gate opening! Match ${reqLabels} before entering ${gate.label}!`,
                    { x: gate.x, y: gy },
                    'WRONG TIMING! -1'
                  );
                }
                if (this.outcome) return this.outcome;
              }
            } else if (gate.lockedFlash <= 0.1) {
              this.mistakes += 1;
              if (this.colorPhase.enabled && !phaseAllowsGate) {
                this.applyTimePenalty(2.5);
              }
              const msg = this.colorPhase.enabled && !phaseAllowsGate
                ? `Gate sealed by ${this.colorPhase.current.toUpperCase()} Phase (-2.5s)! Wait for CYAN.`
                : 'Gate is sealed! Match both Vessel A and Vessel B target water levels first.';
              this.pushFeedback(
                msg,
                'warn',
                { x: gate.x, y: gy },
                this.colorPhase.enabled && !phaseAllowsGate ? `${this.colorPhase.current.toUpperCase()} -2.5s` : 'GATE LOCKED!'
              );
            }
            gate.lockedFlash = 1;
          }
        } else if (!gate.breached && !justExpiredSync) {
          const inGateX = player.x >= gx + 8 && player.x <= gx + gate.width - 8;
          const inGateY = player.y >= gy + 6 && player.y <= gy + gate.height - 4;
          if (inGateX && inGateY) {
            if (this.gatesList.length === 1) {
              gate.breached = true;
              this.gate = gate;
              this.outcome = {
                result: 'won',
                lastGate: gate,
                reason: 'You balanced the water vessels and timed the Mycelial Gate!'
              };
              return this.outcome;
            }

            // Multi-gate: mark this gate as breached & check if all gates are breached
            gate.breached = true;
            const remainingGates = this.gatesList.filter((g) => !g.breached);
            if (remainingGates.length === 0) {
              this.syncActive = false;
              this.gate = gate;
              this.outcome = {
                result: 'won',
                lastGate: gate,
                reason: this.levelDef?.id === 5
                  ? 'All 3 Ancient Clepsydra gates synchronized in Cyan resonance — Championship Complete!'
                  : (this.gatesList.length >= 3
                    ? 'All 3 sequential Deep Hyphae gates synchronized in time!'
                    : 'Both Emerald and Amber Gates synchronized in time!')
              };
              return this.outcome;
            }

            // Start or refresh sequential gate sync window timer & escalate boss stage
            this.syncActive = true;
            this.syncTimer = this.syncWindowMax;
            const breachedTotal = this.gatesList.filter((g) => g.breached).length;
            const nextStage = Math.min(3, 1 + breachedTotal);
            if (nextStage > this.bossStage) {
              this.bossStage = nextStage;
              if (this.spores && typeof this.spores.setBossStage === 'function') {
                this.spores.setBossStage(nextStage);
              }
            }
            const nextGate = remainingGates[0];
            const stageTag = this.spores?.guardian
              ? `STAGE ${this.bossStage}! `
              : '';
            this.pushFeedback(
              `${stageTag}${gate.label} breached! Reach ${nextGate.label} within ${this.syncWindowMax}s!`,
              'success',
              { x: gate.x, y: gy },
              this.spores?.guardian ? `STAGE ${this.bossStage} GUARDIAN!` : 'GATE SYNCED!'
            );
          }
        }
      }

      if (justExpiredSync) {
        for (const gate of this.gatesList) {
          const gx = gate.x - gate.width * 0.5;
          const gy = gate.y - gate.height * 0.5;
          if (player.x >= gx && player.x <= gx + gate.width && player.y >= gy && player.y <= gy + gate.height) {
            player.y = gy - player.radius - 6;
            player.vy = -120;
          }
        }
      }

      return null;
    }
  }

  ns.GateAndHazardSystem = GateAndHazardSystem;
})(window.HyphaeRush);
