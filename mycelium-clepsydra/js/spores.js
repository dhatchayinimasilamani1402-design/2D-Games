/**
 * Manages dormant & moving spore hazards, dangerous dead-end zones,
 * proximity warning animations, and collision-based failure triggers.
 */
(function (ns) {
  'use strict';

  class SporeHazardSystem {
    /**
     * @param {object} config
     */
    constructor(config) {
      this.config = config;
      this.elapsed = 0;
      this.hazards = [];
      this.deadEndZones = [];
    }

    /** Load dormant/moving spore hazards and dead-end alcoves from level config. */
    loadLevel(levelDef) {
      this.elapsed = 0;
      const defaultDeadEnds = [
        { id: 'deadend-west', x: 105, y: 320, radius: 26, pulse: 0.0 },
        { id: 'deadend-east', x: 855, y: 320, radius: 26, pulse: 1.7 },
        { id: 'deadend-top', x: 480, y: 92, radius: 24, pulse: 3.1 }
      ];
      const defs = levelDef?.deadEnds || defaultDeadEnds;
      this.hazards = defs.map((d, idx) => ({
        id: d.id || `spore-${idx}`,
        baseX: d.x,
        baseY: d.y,
        x: d.x,
        y: d.y,
        radius: d.radius || 22,
        pulse: d.pulse || 0,
        patrol: d.patrol || null,
        lethal: Boolean(d.lethal),
        moving: Boolean(d.patrol),
        warningLevel: 0,
        flareWave: 0,
        hitFlash: 0
      }));

      this.deadEndZones = (levelDef?.deadEndZones || []).map((z) => ({ ...z }));
    }

    /** Advance moving spore patrols, warning animations, and proximity alerts. */
    update(dt, player) {
      this.elapsed += dt;

      for (const h of this.hazards) {
        h.pulse += dt * (h.moving ? 4.2 : 2.6);
        if (h.hitFlash > 0) {
          h.hitFlash = Math.max(0, h.hitFlash - dt * 2.5);
        }

        // Update moving spore patrol coordinates
        if (h.patrol) {
          const p = h.patrol;
          const phase = this.elapsed * (p.speed || 1.6) + (p.phase || 0);
          if (p.axis === 'x') {
            h.x = h.baseX + Math.sin(phase) * (p.range || 50);
          } else if (p.axis === 'y') {
            h.y = h.baseY + Math.sin(phase) * (p.range || 45);
          } else if (p.axis === 'orbit') {
            h.x = h.baseX + Math.cos(phase) * (p.range || 40);
            h.y = h.baseY + Math.sin(phase) * (p.rangeY || p.range || 40);
          }
        }

        // Periodic telegraph flare animation
        h.flareWave = (h.flareWave + dt * (h.lethal ? 0.85 : 0.5)) % 1;

        // Proximity warning ramp when player approaches hazard
        const dist = Math.hypot(player.x - h.x, player.y - h.y);
        const warnRadius = h.radius + (h.lethal ? 72 : 52);
        const targetWarn = dist < warnRadius
          ? Math.max(0, Math.min(1, 1 - (dist - h.radius) / Math.max(1, warnRadius - h.radius)))
          : 0;
        h.warningLevel += (targetWarn - h.warningLevel) * Math.min(1, dt * 10);
      }
    }

    /** Resolve player collisions against moving, dormant, and lethal dead-end spores. */
    resolveCollisions(player, gateSystem) {
      for (const h of this.hazards) {
        const dx = player.x - h.x;
        const dy = player.y - h.y;
        const dist = Math.hypot(dx, dy);
        const minDist = player.radius + h.radius;

        if (dist >= minDist) continue;

        const nx = dist > 0.001 ? dx / dist : 0;
        const ny = dist > 0.001 ? dy / dist : 1;
        const overlap = minDist - dist;
        player.x += nx * (overlap + 4);
        player.y += ny * (overlap + 4);
        player.vx = nx * 215;
        player.vy = ny * 215;
        h.hitFlash = 1;

        if (h.lethal) {
          gateSystem.vitality = 0;
          gateSystem.mistakes += 1;
          gateSystem.pushFeedback(
            'Consumed by a Lethal Spore Dead-End!',
            'danger',
            { x: h.x, y: h.y },
            'DEAD-END FATAL!'
          );
          gateSystem.outcome = {
            result: 'lost',
            reason: 'You entered a Lethal Spore Dead-End trap!'
          };
          return gateSystem.outcome;
        }

        const label = h.moving ? 'MOVING SPORE! -1' : 'SPORE HIT! -1';
        const msg = h.moving ? 'Moving Spore hazard hit!' : 'Dormant Spore Dead-End hit!';
        gateSystem._applyMistakePenalty(msg, { x: h.x, y: h.y }, label);
        if (gateSystem.outcome) return gateSystem.outcome;
      }
      return null;
    }
  }

  ns.SporeHazardSystem = SporeHazardSystem;
})(window.HyphaeRush);
