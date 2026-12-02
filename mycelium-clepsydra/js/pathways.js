/**
 * Manages collapsing fungal pathways and cyclic temporary blocked routes.
 */
(function (ns) {
  'use strict';

  class PathwayHazardSystem {
    /**
     * @param {object} config
     */
    constructor(config) {
      this.config = config;
      this.elapsed = 0;
      this.collapsingPaths = [];
      this.blockedRoutes = [];
    }

    /** Load collapsing pathways & temporary blocked routes from level config. */
    loadLevel(levelDef) {
      this.elapsed = 0;
      this.collapsingPaths = (levelDef?.collapsingPaths || []).map((p, idx) => ({
        id: p.id || `collapse-${idx}`,
        x: p.x,
        y: p.y,
        width: p.width,
        height: p.height,
        collapseDelay: p.collapseDelay || 1.25,
        respawnTime: p.respawnTime || 3.4,
        state: 'intact', // 'intact' | 'cracking' | 'collapsed'
        timer: 0,
        shakeOffset: 0,
        hitFlash: 0
      }));

      this.blockedRoutes = (levelDef?.blockedRoutes || []).map((r, idx) => ({
        id: r.id || `blocked-${idx}`,
        x: r.x,
        y: r.y,
        width: r.width,
        height: r.height,
        cycleDuration: r.cycleDuration || 6.5,
        blockRatio: r.blockRatio !== undefined ? r.blockRatio : 0.44,
        phaseOffset: r.phaseOffset || 0,
        state: 'open', // 'open' | 'warning' | 'blocked'
        solid: false,
        growth: 0,
        hitFlash: 0
      }));
    }

    /** Advance pathway cracking/regrowth and temporary route overgrowth cycles. */
    update(dt, player) {
      this.elapsed += dt;

      // 1. Update Collapsing Fungal Pathways
      for (const p of this.collapsingPaths) {
        if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt * 2.5);

        const inside = (
          player.x + player.radius * 0.6 >= p.x &&
          player.x - player.radius * 0.6 <= p.x + p.width &&
          player.y + player.radius * 0.6 >= p.y &&
          player.y - player.radius * 0.6 <= p.y + p.height
        );

        if (p.state === 'intact') {
          p.shakeOffset = 0;
          if (inside) {
            p.state = 'cracking';
            p.timer = p.collapseDelay;
          }
        } else if (p.state === 'cracking') {
          p.timer -= dt;
          p.shakeOffset = Math.sin(this.elapsed * 45) * 3;
          if (p.timer <= 0) {
            p.state = 'collapsed';
            p.timer = p.respawnTime;
            p.shakeOffset = 0;
          }
        } else if (p.state === 'collapsed') {
          p.timer -= dt;
          if (p.timer <= 0) {
            p.state = 'intact';
            p.timer = 0;
          }
        }
      }

      // 2. Update Temporary Blocked Routes
      for (const r of this.blockedRoutes) {
        if (r.hitFlash > 0) r.hitFlash = Math.max(0, r.hitFlash - dt * 2.5);

        const dur = Math.max(1, r.cycleDuration);
        const phase = ((this.elapsed / dur) + r.phaseOffset) % 1;
        const warnStart = Math.max(r.blockRatio, 0.84);

        if (phase < r.blockRatio) {
          r.state = 'blocked';
          r.solid = true;
          r.growth += (1 - r.growth) * Math.min(1, dt * 10);
        } else if (phase >= warnStart) {
          r.state = 'warning';
          r.solid = false;
          r.growth += (0.35 - r.growth) * Math.min(1, dt * 10);
        } else {
          r.state = 'open';
          r.solid = false;
          r.growth += (0 - r.growth) * Math.min(1, dt * 10);
        }
      }
    }

    /** Resolve player collisions against collapsed pathways & blocked overgrowth routes. */
    resolveCollisions(player, gateSystem) {
      // 1. Collapsed fungal chasm hazard
      for (const p of this.collapsingPaths) {
        if (p.state !== 'collapsed') continue;
        const overlap = gateSystem._resolveCircleRect(player, p.x, p.y, p.width, p.height, 0.5);
        if (overlap) {
          p.hitFlash = 1;
          if (gateSystem.invulnTimer <= 0) {
            gateSystem.applyTimePenalty(2.5, 50);
            gateSystem._applyMistakePenalty(
              'Fungal bridge collapsed (-2.5s)! Wait for regrowth.',
              { x: p.x + p.width * 0.5, y: p.y },
              'COLLAPSED! -1 / -2.5s'
            );
            if (gateSystem.outcome) return gateSystem.outcome;
          }
        }
      }

      // 2. Temporary blocked routes (solid overgrowth wall)
      for (const r of this.blockedRoutes) {
        if (!r.solid) continue;
        const hit = gateSystem._resolveCircleRect(player, r.x, r.y, r.width, r.height, 0.72);
        if (hit) {
          const wasFlashing = r.hitFlash > 0.25;
          r.hitFlash = 1;
          if (!wasFlashing) {
            gateSystem.applyTimePenalty(1.5, 40);
            gateSystem.pushFeedback(
              'Route temporarily overgrown (-1.5s / -40 pts)! Take a branching path or wait.',
              'warn',
              { x: r.x + r.width * 0.5, y: r.y },
              'BLOCKED! -1.5s'
            );
          }
        }
      }

      return null;
    }
  }

  ns.PathwayHazardSystem = PathwayHazardSystem;
})(window.HyphaeRush);
