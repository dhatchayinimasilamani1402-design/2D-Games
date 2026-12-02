/**
 * Controls player-operated water siphons, hyphae flow routing,
 * vessel water-level balancing, and smooth water animations.
 */
(function (ns) {
  'use strict';

  class WaterSystem {
    /**
     * @param {object} config
     * @param {Environment} environment
     */
    constructor(config, environment) {
      this.config = config;
      this.cfg = config.WATER;
      this.env = environment;
      this.tolerance = this.cfg.TARGET_TOLERANCE;
      this.pressureMultiplier = 1;
      this.selectedIndex = 0;
      this.nearIndex = -1;
      this.hoveredControl = null;
    }

    /** Reset siphon selection, difficulty pressure, and sync initial flow state. */
    reset(levelDef = null) {
      this.tolerance = levelDef?.targetTolerance || this.cfg.TARGET_TOLERANCE;
      this.pressureMultiplier = 1;
      this.selectedIndex = 0;
      this.nearIndex = -1;
      this.hoveredControl = null;
      this._syncLinkFlows();
    }

    /** Update mid-run pressure multiplier as countdown time grows urgent. */
    setPressureMultiplier(mult) {
      this.pressureMultiplier = Math.max(1, mult);
    }

    /** Return currently active/selected siphon. */
    getSelectedSiphon() {
      return this.env.siphons[this.selectedIndex] || this.env.siphons[0];
    }

    /** Select siphon by index. */
    selectSiphon(index) {
      if (index >= 0 && index < this.env.siphons.length) {
        this.selectedIndex = index;
      }
    }

    /** Cycle between available siphons. */
    cycleSiphon() {
      if (this.env.siphons.length === 0) return;
      this.selectedIndex = (this.selectedIndex + 1) % this.env.siphons.length;
    }

    /** Adjust selected siphon flow rate by signed delta. */
    adjustFlow(delta, index = this.selectedIndex) {
      const siphon = this.env.siphons[index];
      if (!siphon) return;
      siphon.flowRate = Math.max(0, Math.min(1, siphon.flowRate + delta));
      if (delta > 0 && !siphon.active && siphon.flowRate > 0) {
        siphon.active = true;
      }
      this._syncLinkFlows();
    }

    /** Toggle a siphon on or off. */
    toggleSiphon(index = this.selectedIndex) {
      const siphon = this.env.siphons[index];
      if (!siphon) return;
      siphon.active = !siphon.active;
      this._syncLinkFlows();
    }

    /** Get clickable canvas hit regions for each siphon's `-`, `+`, and cup valve. */
    getSiphonControls(siphon, index) {
      const btnY = siphon.y + 34;
      return {
        index,
        minus: { x: siphon.x - 24, y: btnY, r: 12 },
        plus: { x: siphon.x + 24, y: btnY, r: 12 },
        cup: { x: siphon.x, y: siphon.y, r: siphon.radius + 6 }
      };
    }

    /** Update hover target when pointer moves over canvas. */
    updateHover(pointerX, pointerY) {
      this.hoveredControl = null;
      for (let i = 0; i < this.env.siphons.length; i++) {
        const ctrl = this.getSiphonControls(this.env.siphons[i], i);
        if (Math.hypot(pointerX - ctrl.minus.x, pointerY - ctrl.minus.y) <= ctrl.minus.r) {
          this.hoveredControl = { index: i, action: 'minus' };
          return;
        }
        if (Math.hypot(pointerX - ctrl.plus.x, pointerY - ctrl.plus.y) <= ctrl.plus.r) {
          this.hoveredControl = { index: i, action: 'plus' };
          return;
        }
        if (Math.hypot(pointerX - ctrl.cup.x, pointerY - ctrl.cup.y) <= ctrl.cup.r) {
          this.hoveredControl = { index: i, action: 'toggle' };
          return;
        }
      }
    }

    /**
     * Handle mouse click on canvas siphon controls.
     * @returns {boolean} true if a siphon control consumed the click
     */
    handlePointerClick(x, y) {
      this.updateHover(x, y);
      if (!this.hoveredControl) return false;
      const { index, action } = this.hoveredControl;
      this.selectSiphon(index);
      if (action === 'minus') {
        this.adjustFlow(-this.cfg.FLOW_STEP, index);
      } else if (action === 'plus') {
        this.adjustFlow(this.cfg.FLOW_STEP, index);
      } else if (action === 'toggle') {
        this.toggleSiphon(index);
      }
      return true;
    }

    /** Handle mouse wheel adjustment over hovered or selected siphon. */
    handleWheel(x, y, deltaY) {
      this.updateHover(x, y);
      const targetIndex = this.hoveredControl ? this.hoveredControl.index : this.selectedIndex;
      if (this.hoveredControl) {
        this.selectSiphon(targetIndex);
      }
      const step = deltaY < 0 ? this.cfg.FLOW_STEP * 0.5 : -this.cfg.FLOW_STEP * 0.5;
      this.adjustFlow(step, targetIndex);
    }

    /** Propagate siphon rates onto hyphae links using per-link weights. */
    _syncLinkFlows() {
      for (const link of this.env.hyphaeLinks) {
        const siphon = this.env.siphons[link.siphonIndex];
        const baseFlow = siphon && siphon.active ? siphon.flowRate : 0;
        const weight = link.weight !== undefined ? link.weight : 1;
        link.flow = baseFlow * weight;
      }
    }

    /**
     * Advance siphon proximity selection, held flow adjustment, vessel water levels,
     * and smooth visual water animations.
     */
    update(dt, player, input) {
      // Auto-select nearest siphon when the player pod moves close
      let closestIdx = -1;
      let closestDist = this.cfg.SIPHON_INTERACT_RADIUS;
      for (let i = 0; i < this.env.siphons.length; i++) {
        const s = this.env.siphons[i];
        const d = Math.hypot(player.x - s.x, player.y - s.y);
        if (d <= closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }
      if (closestIdx !== -1 && closestIdx !== this.nearIndex) {
        this.selectedIndex = closestIdx;
      }
      this.nearIndex = closestIdx;

      // Held keyboard flow adjustment (Q / E or - / + for selected siphon)
      const adjustDir = input.getFlowAdjustDirection();
      if (adjustDir !== 0) {
        this.adjustFlow(adjustDir * this.cfg.FLOW_HOLD_RATE * dt, this.selectedIndex);
      }

      // Simultaneous dual-siphon hotkeys (Z/X for Siphon 1, C/V for Siphon 2)
      if (typeof input.getDualSiphonDirections === 'function') {
        const dualDirs = input.getDualSiphonDirections();
        for (let idx = 0; idx < dualDirs.length; idx++) {
          if (dualDirs[idx] !== 0 && this.env.siphons[idx]) {
            this.adjustFlow(dualDirs[idx] * this.cfg.FLOW_HOLD_RATE * dt, idx);
          }
        }
      }

      this.updateHover(input.pointer.x, input.pointer.y);
      this._syncLinkFlows();

      // Compute independent incoming water for each vessel weighted by incoming link capacity
      const inflows = this.env.vessels.map(() => 0);
      const totalWeights = this.env.vessels.map(() => 0);
      for (const link of this.env.hyphaeLinks) {
        if (link.vesselIndex !== undefined) {
          inflows[link.vesselIndex] += link.flow;
          totalWeights[link.vesselIndex] += link.weight !== undefined ? link.weight : 1;
        }
      }

      for (let i = 0; i < this.env.vessels.length; i++) {
        const vessel = this.env.vessels[i];
        const normWeight = Math.max(1, totalWeights[i]);
        const maxInflow = vessel.maxInflowRate !== undefined ? vessel.maxInflowRate : this.cfg.MAX_INFLOW_RATE;
        const baseDrain = vessel.drainRate !== undefined ? vessel.drainRate : this.cfg.VESSEL_DRAIN_RATE;
        const drainRate = baseDrain * this.pressureMultiplier;

        const netInflow = (inflows[i] / normWeight) * maxInflow;
        vessel.inflow = netInflow;

        // Independent water-level tracking against each vessel's seepage rate
        const netRate = netInflow - drainRate;
        vessel.netRate = netRate;
        vessel.trend = netRate > 0.004 ? 'up' : (netRate < -0.004 ? 'down' : 'steady');
        vessel.fill = Math.max(0, Math.min(1, vessel.fill + netRate * dt));

        // Smooth visual displayFill interpolation
        const lerpFactor = Math.min(1, dt * this.cfg.DISPLAY_SMOOTH_SPEED);
        vessel.displayFill += (vessel.fill - vessel.displayFill) * lerpFactor;

        // Check whether water level matches target within level tolerance
        vessel.matched = Math.abs(vessel.fill - vessel.target) <= this.tolerance;

        this._updateVesselBubbles(vessel, dt);
      }
    }

    /** Spawn and animate subtle water bubbles inside vessels proportional to inflow. */
    _updateVesselBubbles(vessel, dt) {
      if (vessel.inflow > 0.015 && vessel.displayFill > 0.08 && Math.random() < vessel.inflow * 18 * dt) {
        vessel.bubbles.push({
          x: vessel.x + (Math.random() - 0.5) * (vessel.width - 18),
          yOffset: 6,
          vy: 24 + Math.random() * 24,
          r: 1.5 + Math.random() * 2
        });
      }

      const maxWaterHeight = Math.max(8, vessel.height * vessel.displayFill - 6);
      for (let i = vessel.bubbles.length - 1; i >= 0; i--) {
        const b = vessel.bubbles[i];
        b.yOffset += b.vy * dt;
        if (b.yOffset >= maxWaterHeight) {
          vessel.bubbles.splice(i, 1);
        }
      }
    }
  }

  ns.WaterSystem = WaterSystem;
})(window.HyphaeRush);
