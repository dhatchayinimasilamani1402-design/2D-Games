/**
 * Controls player-operated water siphons, diverter valve redirection,
 * water distribution logic, independent vessel tracking, and smooth animations.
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
      this.nearDiverter = -1;
      this.hoveredControl = null;
      this.hoveredDiverter = -1;
      this.lastRedirect = null;
    }

    /** Reset siphon selection, difficulty pressure, and sync initial flow state. */
    reset(levelDef = null) {
      this.tolerance = levelDef?.targetTolerance || this.cfg.TARGET_TOLERANCE;
      this.pressureMultiplier = 1;
      this.selectedIndex = 0;
      this.nearIndex = -1;
      this.nearDiverter = -1;
      this.hoveredControl = null;
      this.hoveredDiverter = -1;
      this.lastRedirect = null;
      this._syncLinkFlows(null);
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
      this._syncLinkFlows(null);
    }

    /** Toggle a siphon on or off. */
    toggleSiphon(index = this.selectedIndex) {
      const siphon = this.env.siphons[index];
      if (!siphon) return;
      siphon.active = !siphon.active;
      this._syncLinkFlows(null);
    }

    /** Cycle a diverter junction valve's water redirection mode ('left' | 'split' | 'right'). */
    cycleDiverter(junctionIdx = null) {
      const junctions = this.env.junctions || [];
      let targetIdx = junctionIdx;
      if (targetIdx === null || targetIdx < 0) {
        if (this.nearDiverter >= 0) {
          targetIdx = this.nearDiverter;
        } else {
          // Default to central Nexus valve or first diverter
          const diverters = junctions
            .map((j, idx) => (j.diverter ? idx : -1))
            .filter((idx) => idx >= 0);
          if (diverters.length === 0) return null;
          targetIdx = diverters[diverters.length - 1];
        }
      }
      const j = junctions[targetIdx];
      if (!j || !j.diverter) return null;
      const modes = j.modes || ['left', 'split', 'right'];
      j.modeIndex = ((j.modeIndex || 0) + 1) % modes.length;
      const mode = modes[j.modeIndex];
      this.lastRedirect = { junction: j, mode, index: targetIdx };
      this._syncLinkFlows(null);
      return this.lastRedirect;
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
      this.hoveredDiverter = -1;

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

      for (let i = 0; i < this.env.junctions.length; i++) {
        const j = this.env.junctions[i];
        if (!j.diverter) continue;
        if (Math.hypot(pointerX - j.x, pointerY - j.y) <= (j.radius || 16) + 10) {
          this.hoveredDiverter = i;
          return;
        }
      }
    }

    /**
     * Handle mouse click on canvas siphon or diverter controls.
     * @returns {boolean} true if a control consumed the click
     */
    handlePointerClick(x, y) {
      this.lastRedirect = null;
      this.updateHover(x, y);
      if (this.hoveredDiverter >= 0) {
        this.cycleDiverter(this.hoveredDiverter);
        return true;
      }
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

    /** Return routing multiplier for a single diverter junction and branch side. */
    _getDiverterMultiplier(diverterIdx, branch) {
      if (diverterIdx === null || diverterIdx === undefined) return 1;
      const j = this.env.junctions[diverterIdx];
      if (!j || !j.diverter) return 1;
      const modes = j.modes || ['left', 'split', 'right'];
      const mode = modes[j.modeIndex || 0] || 'split';
      if (mode === 'left') return branch === 'left' ? 1.7 : 0.3;
      if (mode === 'right') return branch === 'right' ? 1.7 : 0.3;
      return 1;
    }

    /** Propagate siphon rates onto hyphae links with barrier & diverter distribution logic. */
    _syncLinkFlows(barrierSystem) {
      for (const link of this.env.hyphaeLinks) {
        const siphon = this.env.siphons[link.siphonIndex];
        const baseFlow = siphon && siphon.active ? siphon.flowRate : 0;
        const weight = link.weight !== undefined ? link.weight : 1;
        let gateMult = 1;
        link.throttled = false;

        if (link.barrierId && barrierSystem) {
          const b = typeof barrierSystem.getById === 'function'
            ? barrierSystem.getById(link.barrierId)
            : null;
          if (b) {
            if (b.solid) {
              gateMult = 0.25;
              link.throttled = true;
            } else {
              gateMult = 1.15;
            }
          }
        }

        const routeMult =
          this._getDiverterMultiplier(link.diverterIdx, link.branch) *
          this._getDiverterMultiplier(link.diverterIdx2, link.branch2);
        link.boosted = routeMult > 1.2;
        link.diverted = routeMult < 0.5;

        link.flow = baseFlow * weight * gateMult * routeMult;
      }
    }

    /**
     * Advance siphon/diverter proximity, held flow adjustment, independent vessel tracking,
     * and smooth visual water animations.
     */
    update(dt, player, input, barrierSystem = null) {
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

      // Track nearest diverter junction valve for keyboard redirection (KeyF)
      let closestDiv = -1;
      let closestDivDist = 72;
      for (let i = 0; i < this.env.junctions.length; i++) {
        const j = this.env.junctions[i];
        if (!j.diverter) continue;
        const d = Math.hypot(player.x - j.x, player.y - j.y);
        if (d <= closestDivDist) {
          closestDivDist = d;
          closestDiv = i;
        }
      }
      this.nearDiverter = closestDiv;

      const adjustDir = input.getFlowAdjustDirection();
      if (adjustDir !== 0) {
        this.adjustFlow(adjustDir * this.cfg.FLOW_HOLD_RATE * dt, this.selectedIndex);
      }

      if (typeof input.getDualSiphonDirections === 'function') {
        const dualDirs = input.getDualSiphonDirections();
        for (let idx = 0; idx < dualDirs.length; idx++) {
          if (dualDirs[idx] !== 0 && this.env.siphons[idx]) {
            this.adjustFlow(dualDirs[idx] * this.cfg.FLOW_HOLD_RATE * dt, idx);
          }
        }
      }

      this.updateHover(input.pointer.x, input.pointer.y);
      this._syncLinkFlows(barrierSystem);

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

        const capacity = Math.max(0.25, vessel.capacity !== undefined ? vessel.capacity : 1);
        const netInflow = (inflows[i] / normWeight) * maxInflow;
        vessel.inflow = netInflow;

        const netRate = (netInflow - drainRate) / capacity;
        vessel.netRate = netRate;
        vessel.trend = netRate > 0.004 ? 'up' : (netRate < -0.004 ? 'down' : 'steady');
        vessel.fill = Math.max(0, Math.min(1, vessel.fill + netRate * dt));

        const lerpFactor = Math.min(1, dt * this.cfg.DISPLAY_SMOOTH_SPEED);
        vessel.displayFill += (vessel.fill - vessel.displayFill) * lerpFactor;

        vessel.matched = Math.abs(vessel.fill - vessel.target) <= this.tolerance;

        this._updateVesselBubbles(vessel, dt);
      }
    }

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
