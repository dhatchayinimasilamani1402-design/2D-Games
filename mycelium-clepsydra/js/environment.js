/**
 * Subterranean fungal forest environment, glowing mushrooms, roots,
 * hyphae network strands, water-drip siphons, water vessels, and particles.
 */
(function (ns) {
  'use strict';

  class Environment {
    /**
     * @param {object} config
     */
    constructor(config) {
      this.config = config;
      this.width = config.CANVAS_WIDTH;
      this.height = config.CANVAS_HEIGHT;
      this.elapsed = 0;

      this.ceilingRoots = this._createCeilingRoots();
      this.bgSilhouettes = this._createBackgroundSilhouettes();
      this.roots = this._createFungalRoots();
      this.mushrooms = this._createGlowingMushrooms();
      this.particles = this._createParticles(58);

      this.reset();
    }

    /** Reset siphons, vessels, hyphae flow states, and animated droplets. */
    reset() {
      this.elapsed = 0;
      this.siphons = this._createSiphons();
      this.junctions = this._createJunctions();
      this.vessels = this._createVessels();
      this.hyphaeLinks = this._createHyphaeLinks();
      this.drips = [];
      this.splashes = [];
    }

    _createCeilingRoots() {
      return [
        { x: 90, len: 74, width: 12, swayOffset: 0.4 },
        { x: 195, len: 52, width: 8, swayOffset: 1.2 },
        { x: 340, len: 68, width: 10, swayOffset: 2.1 },
        { x: 525, len: 58, width: 9, swayOffset: 0.9 },
        { x: 695, len: 78, width: 13, swayOffset: 1.7 },
        { x: 845, len: 62, width: 10, swayOffset: 2.6 }
      ];
    }

    _createBackgroundSilhouettes() {
      return [
        { x: 135, y: 542, h: 165, capR: 62, color: 'rgba(20, 44, 62, 0.45)' },
        { x: 280, y: 545, h: 120, capR: 46, color: 'rgba(24, 50, 70, 0.36)' },
        { x: 470, y: 548, h: 190, capR: 76, color: 'rgba(18, 40, 58, 0.42)' },
        { x: 675, y: 544, h: 135, capR: 52, color: 'rgba(22, 48, 66, 0.38)' },
        { x: 825, y: 542, h: 172, capR: 66, color: 'rgba(19, 43, 60, 0.44)' }
      ];
    }

    _createFungalRoots() {
      return [
        { x1: 36, y1: 560, cx1: 125, cy1: 430, cx2: 185, cy2: 310, x2: 205, y2: 175 },
        { x1: 160, y1: 565, cx1: 230, cy1: 470, cx2: 330, cy2: 360, x2: 430, y2: 295 },
        { x1: 515, y1: 565, cx1: 485, cy1: 440, cx2: 560, cy2: 320, x2: 645, y2: 265 },
        { x1: 890, y1: 562, cx1: 820, cy1: 445, cx2: 765, cy2: 330, x2: 755, y2: 195 },
        { x1: 310, y1: 18, cx1: 360, cy1: 110, cx2: 410, cy2: 160, x2: 465, y2: 205 },
        { x1: 640, y1: 18, cx1: 610, cy1: 105, cx2: 560, cy2: 165, x2: 515, y2: 205 }
      ];
    }

    _createGlowingMushrooms() {
      const c = this.config.COLORS;
      return [
        { x: 68, y: 548, h: 72, capR: 34, tilt: -0.1, color: c.MUSHROOM_CYAN, spots: true, phase: 0.2 },
        { x: 108, y: 552, h: 46, capR: 22, tilt: 0.14, color: c.MUSHROOM_VIOLET, spots: false, phase: 1.5 },
        { x: 146, y: 554, h: 30, capR: 14, tilt: 0.22, color: c.MUSHROOM_CYAN, spots: false, phase: 2.3 },
        { x: 248, y: 552, h: 50, capR: 25, tilt: -0.06, color: c.MUSHROOM_AMBER, spots: true, phase: 0.9 },
        { x: 282, y: 555, h: 28, capR: 13, tilt: 0.12, color: c.MUSHROOM_AMBER, spots: false, phase: 1.9 },
        { x: 460, y: 556, h: 38, capR: 18, tilt: -0.08, color: c.MUSHROOM_CYAN, spots: false, phase: 2.7 },
        { x: 678, y: 553, h: 44, capR: 21, tilt: 0.08, color: c.MUSHROOM_VIOLET, spots: true, phase: 1.1 },
        { x: 840, y: 548, h: 76, capR: 36, tilt: -0.11, color: c.MUSHROOM_CYAN, spots: true, phase: 0.6 },
        { x: 888, y: 552, h: 48, capR: 23, tilt: 0.16, color: c.MUSHROOM_AMBER, spots: true, phase: 2.1 },
        { x: 918, y: 556, h: 26, capR: 12, tilt: 0.24, color: c.MUSHROOM_VIOLET, spots: false, phase: 3.1 }
      ];
    }

    _createParticles(count) {
      const particles = [];
      const colors = [
        this.config.COLORS.SPORE_MOTE,
        this.config.COLORS.MUSHROOM_CYAN,
        this.config.COLORS.MUSHROOM_AMBER,
        this.config.COLORS.MUSHROOM_VIOLET
      ];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1.1 + Math.random() * 2.6,
          vx: (Math.random() - 0.5) * 16,
          vy: -8 - Math.random() * 18,
          phase: Math.random() * Math.PI * 2,
          color: colors[i % colors.length]
        });
      }
      return particles;
    }

    /** Player-controllable water-drip siphons with initial flow rates. */
    _createSiphons() {
      return [
        {
          id: 'siphon-west',
          label: 'Siphon W',
          x: 185,
          y: 150,
          radius: 25,
          active: true,
          flowRate: 0.35,
          dripTimer: 0.1
        },
        {
          id: 'siphon-east',
          label: 'Siphon E',
          x: 775,
          y: 150,
          radius: 25,
          active: true,
          flowRate: 0.30,
          dripTimer: 0.28
        }
      ];
    }

    /** Hyphae relay junctions guiding flow across the forest canopy. */
    _createJunctions() {
      return [
        { id: 'node-w1', x: 325, y: 240, radius: 13 },
        { id: 'node-center', x: 480, y: 295, radius: 16 },
        { id: 'node-e1', x: 635, y: 240, radius: 13 }
      ];
    }

    /** Target water vessels with current fill, smoothed displayFill, and bubbles. */
    _createVessels() {
      return [
        {
          id: 'vessel-left',
          label: 'Vessel A',
          shortLabel: 'A',
          x: 325,
          y: 430,
          width: 68,
          height: 96,
          fill: 0.32,
          displayFill: 0.32,
          target: 0.65,
          inflow: 0,
          matched: false,
          bubbles: []
        },
        {
          id: 'vessel-right',
          label: 'Vessel B',
          shortLabel: 'B',
          x: 635,
          y: 430,
          width: 68,
          height: 96,
          fill: 0.28,
          displayFill: 0.28,
          target: 0.50,
          inflow: 0,
          matched: false,
          bubbles: []
        }
      ];
    }

    /** Curved fungal hyphae strands connecting siphons, junctions, and vessels. */
    _createHyphaeLinks() {
      const s = this.siphons;
      const j = this.junctions;
      const v = this.vessels;
      return [
        { from: s[0], to: j[0], cpX: 235, cpY: 220, phase: 0.0, siphonIndex: 0, flow: 0.35 },
        { from: s[1], to: j[2], cpX: 725, cpY: 220, phase: 0.35, siphonIndex: 1, flow: 0.30 },
        { from: j[0], to: j[1], cpX: 405, cpY: 235, phase: 0.6, siphonIndex: 0, flow: 0.35 },
        { from: j[2], to: j[1], cpX: 555, cpY: 235, phase: 0.15, siphonIndex: 1, flow: 0.30 },
        { from: j[0], to: { x: v[0].x, y: v[0].y - v[0].height * 0.5 }, cpX: 295, cpY: 325, phase: 0.45, siphonIndex: 0, vesselIndex: 0, flow: 0.35 },
        { from: j[1], to: { x: v[0].x, y: v[0].y - v[0].height * 0.5 }, cpX: 410, cpY: 360, phase: 0.8, siphonIndex: 1, vesselIndex: 0, flow: 0.12 },
        { from: j[2], to: { x: v[1].x, y: v[1].y - v[1].height * 0.5 }, cpX: 665, cpY: 325, phase: 0.25, siphonIndex: 1, vesselIndex: 1, flow: 0.30 },
        { from: j[1], to: { x: v[1].x, y: v[1].y - v[1].height * 0.5 }, cpX: 550, cpY: 360, phase: 0.7, siphonIndex: 0, vesselIndex: 1, flow: 0.12 }
      ];
    }

    /** Advance ambient particles, siphon drips, splash rings, and hyphae pulses. */
    update(dt) {
      this.elapsed += dt;

      // Floating glowing particles
      for (const p of this.particles) {
        p.x += (p.vx + Math.sin(this.elapsed + p.phase) * 5) * dt;
        p.y += p.vy * dt;
        p.phase += dt * 2.4;
        if (p.y < -12) {
          p.y = this.height - 46;
          p.x = Math.random() * this.width;
        }
        if (p.x < -12) p.x = this.width + 12;
        if (p.x > this.width + 12) p.x = -12;
      }

      // Falling water drops scaled by siphon flowRate
      for (const siphon of this.siphons) {
        if (!siphon.active || siphon.flowRate <= 0.02) continue;
        const interval = 0.78 - siphon.flowRate * 0.62;
        siphon.dripTimer += dt;
        if (siphon.dripTimer >= interval) {
          siphon.dripTimer = 0;
          this.drips.push({
            x: siphon.x + (Math.random() - 0.5) * 9,
            y: 34,
            vy: 135 + siphon.flowRate * 85,
            r: 2.6 + siphon.flowRate * 1.6,
            targetY: siphon.y - 10
          });
        }
      }

      for (let i = this.drips.length - 1; i >= 0; i--) {
        const d = this.drips[i];
        d.vy += 295 * dt;
        d.y += d.vy * dt;
        if (d.y >= d.targetY) {
          this.splashes.push({ x: d.x, y: d.targetY, r: 4, alpha: 0.85 });
          this.drips.splice(i, 1);
        }
      }

      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const sp = this.splashes[i];
        sp.r += 34 * dt;
        sp.alpha -= 1.8 * dt;
        if (sp.alpha <= 0) {
          this.splashes.splice(i, 1);
        }
      }

      // Advance glowing flow pulses proportional to each link's active flow
      for (const link of this.hyphaeLinks) {
        const speed = 0.14 + (link.flow || 0) * 0.78;
        if (link.flow > 0.01) {
          link.phase = (link.phase + dt * speed) % 1;
        }
      }
    }
  }

  ns.Environment = Environment;
})(window.HyphaeRush);
