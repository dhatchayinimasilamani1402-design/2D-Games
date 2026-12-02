/**
 * Interactive tutorial & live level objective guide for Levels 1–5.
 */
(function (ns) {
  'use strict';

  class TutorialGuide {
    constructor() {
      this.dismissed = false;
      this.levelId = 1;
      this.reset(1);
    }

    /** Reset guide progress for the given level id. */
    reset(levelId = 1) {
      this.levelId = levelId;
      this.step = 0;
      this.hasMovedOrAdjusted = false;
      this.pulse = 0;
    }

    /** Toggle banner visibility without affecting gameplay. */
    setDismissed(dismissed) {
      this.dismissed = Boolean(dismissed);
    }

    /** Mark that the player has moved or adjusted a siphon. */
    notifyPlayerAction() {
      this.hasMovedOrAdjusted = true;
    }

    /** Advance step based on live gameplay state. */
    update(dt, state) {
      this.pulse += dt * 3.5;

      if (this.levelId === 2) {
        this._updateLevel2(state);
        return;
      }
      if (this.levelId === 3 || this.levelId === 5) {
        this.step = state.gates.gate.open ? 1 : 0;
        return;
      }
      if (this.levelId === 4) {
        const gates = state.gates.gatesList || [];
        this.step = gates.filter((g) => g.breached).length;
        return;
      }

      const vA = state.environment.vessels[0];
      const vB = state.environment.vessels[1];
      const gateOpen = state.gates.gate.open;

      if (this.step === 0) {
        if (this.hasMovedOrAdjusted || Math.hypot(state.player.vx, state.player.vy) > 40) {
          this.step = 1;
        }
      }
      if (this.step === 1 && vA && vA.matched) {
        this.step = 2;
      }
      if (this.step === 2 && gateOpen) {
        this.step = 3;
      }
      if (this.step === 3 && !gateOpen && !(vA && vA.matched && vB && vB.matched)) {
        this.step = 2;
      }
    }

    _updateLevel2(state) {
      const gates = state.gates.gatesList || [];
      const gL = gates[0];
      const gR = gates[1];
      const anyBreached = gates.some((g) => g.breached);
      const anyOpen = gates.some((g) => g.open && !g.breached);

      if (anyBreached) {
        this.step = 2;
      } else if (anyOpen && gL && gR) {
        this.step = 1;
      } else {
        this.step = 0;
      }
    }

    /** Return current step prompt and optional canvas highlight target. */
    getCurrentPrompt(environment, gatesOrGate) {
      if (this.dismissed) return null;

      if (this.levelId === 2) {
        return this._getLevel2Prompt(environment, gatesOrGate);
      }
      if (this.levelId === 3) {
        const gate = gatesOrGate.gate || gatesOrGate;
        const cp = gatesOrGate.colorPhase;
        if (gate.open) {
          return {
            stepLabel: 'OBJ 2 / 2',
            text: 'Cyan Phase & Vessels Matched! Time the Red Barrier opening and dash straight into the Sporestorm Gate!',
            target: { x: gate.x, y: gate.y, r: 58, label: 'ENTER GATE' }
          };
        }
        if (gate.vesselsMatched && cp && cp.current !== 'cyan') {
          return {
            stepLabel: 'WAIT PHASE',
            text: `Vessels balanced! Hold steady during ${cp.current.toUpperCase()} Phase — Gate unlocks in CYAN Phase (${cp.timer.toFixed(1)}s)!`,
            target: null
          };
        }
        return {
          stepLabel: 'OBJ 1 / 2',
          text: 'Tune Siphon W (Z/X) & Siphon E (C/V) to match Vessels A (76%), C (56%) & B (34%); Amber/Cyan barriers throttle conduits!',
          target: null
        };
      }
      if (this.levelId === 4) {
        const gates = gatesOrGate.gatesList || [];
        const cp = gatesOrGate.colorPhase;
        const nextGate = gates.find((g) => !g.breached) || gates[0];
        const breachedCount = gates.filter((g) => g.breached).length;

        if (nextGate && nextGate.vesselsMatched && nextGate.prereqMet && cp && cp.enabled && cp.current !== 'cyan') {
          return {
            stepLabel: 'WAIT PHASE',
            text: `Vessels ready for ${nextGate.label}! Hold steady during ${cp.current.toUpperCase()} — unlocks in CYAN (${cp.timer.toFixed(1)}s)!`,
            target: null
          };
        }
        if (breachedCount === 2 && nextGate) {
          return {
            stepLabel: 'OBJ 3 / 3',
            text: `West & East Seals synced! Keep all 4 vessels balanced, cross the Red Barrier & enter ${nextGate.label} (${gatesOrGate.syncTimer.toFixed(1)}s)!`,
            target: nextGate.open ? { x: nextGate.x, y: nextGate.y, r: 56, label: 'FINAL GATE' } : null
          };
        }
        if (breachedCount === 1 && nextGate) {
          return {
            stepLabel: 'OBJ 2 / 3',
            text: `West Seal synced! Match Vessels C (58%) & D (74%) and breach ${nextGate.label} within ${gatesOrGate.syncTimer.toFixed(1)}s!`,
            target: nextGate.open ? { x: nextGate.x, y: nextGate.y, r: 52, label: 'BREACH EAST' } : null
          };
        }
        return {
          stepLabel: 'OBJ 1 / 3',
          text: 'Balance Vessels A (68%) & B (44%) via Siphons (Z/X, C/V, B/N) & Diverter Valves (Click/F) to open [1] West Seal!',
          target: nextGate && nextGate.open ? { x: nextGate.x, y: nextGate.y, r: 52, label: 'BREACH WEST' } : null
        };
      }
      if (this.levelId === 5) {
        const gates = gatesOrGate.gatesList || [];
        const cp = gatesOrGate.colorPhase;
        const nextGate = gates.find((g) => !g.breached) || gates[0];
        const breachedCount = gates.filter((g) => g.breached).length;

        if (nextGate && nextGate.vesselsMatched && nextGate.prereqMet && cp && cp.enabled && cp.current !== 'cyan') {
          return {
            stepLabel: 'WAIT PHASE',
            text: `Clepsydras ready for ${nextGate.label}! Hold all 5 steady — unlocks in CYAN (${cp.timer.toFixed(1)}s)!`,
            target: null
          };
        }
        if (breachedCount === 2 && nextGate) {
          return {
            stepLabel: 'STAGE 3 / 3 · BOSS',
            text: `Final Guardian Fury! Synchronize all 5 Clepsydras, slip past the Guardian & Red Beam in CYAN & breach ${nextGate.label} (${gatesOrGate.syncTimer.toFixed(1)}s)!`,
            target: nextGate.open ? { x: nextGate.x, y: nextGate.y, r: 58, label: 'GRAND GATE!' } : null
          };
        }
        if (breachedCount === 1 && nextGate) {
          return {
            stepLabel: 'STAGE 2 / 3 · ESCALATION',
            text: `West Seal breached — Guardian sweeping wide! Match Clepsydras IV (56%) & V (80%) & breach ${nextGate.label} in CYAN (${gatesOrGate.syncTimer.toFixed(1)}s)!`,
            target: nextGate.open ? { x: nextGate.x, y: nextGate.y, r: 52, label: 'BREACH 2:EAST' } : null
          };
        }
        return {
          stepLabel: 'STAGE 1 / 3 · TRIAL',
          text: 'Outsmart the Ancient Guardian: match Clepsydras I–V (74/46/62/56/80%) & breach 1:W → 2:E → 3:G in CYAN Phase!',
          target: nextGate && nextGate.open ? { x: nextGate.x, y: nextGate.y, r: 52, label: 'BREACH 1:WEST' } : null
        };
      }

      const gate = gatesOrGate.gate || gatesOrGate;
      const sW = environment.siphons[0];
      const sE = environment.siphons[1];
      const vA = environment.vessels[0];
      const vB = environment.vessels[1];

      switch (this.step) {
        case 0:
          return {
            stepLabel: 'TIP 1 / 4',
            text: 'Move with WASD / Arrows (or hold Mouse) to Siphon W, or click Siphon W’s + valve.',
            target: sW ? { x: sW.x, y: sW.y, r: 42, label: 'START HERE' } : null
          };
        case 1:
          return {
            stepLabel: 'TIP 2 / 4',
            text: `Increase Siphon W flow (E / + / Wheel) to raise Vessel A to ${Math.round(vA.target * 100)}%, then steady near ~35%.`,
            target: sW ? { x: sW.x, y: sW.y, r: 42, label: 'RAISE FLOW' } : null
          };
        case 2:
          return {
            stepLabel: 'TIP 3 / 4',
            text: `Now tune Siphon E (press 2 / Tab or click +) so Vessel B reaches ${Math.round(vB.target * 100)}% while Vessel A holds!`,
            target: sE ? { x: sE.x, y: sE.y, r: 42, label: 'TUNE SIPHON E' } : null
          };
        case 3:
        default:
          return {
            stepLabel: 'TIP 4 / 4',
            text: 'Gate is OPEN! Race into the green portal before water levels drift out of range!',
            target: gate ? { x: gate.x, y: gate.y, r: 60, label: 'ENTER NOW!' } : null
          };
      }
    }

    _getLevel2Prompt(environment, gateSystem) {
      const gates = gateSystem.gatesList || [];
      const gL = gates[0];
      const gR = gates[1];
      const vA = environment.vessels[0];
      const vB = environment.vessels[1];

      if (gateSystem.syncActive) {
        const remGate = gates.find((g) => !g.breached);
        return {
          stepLabel: 'SYNC ACTIVE',
          text: `Match ${remGate?.shortLabel === 'L' ? 'Vessel A (72%)' : 'Vessel B (42%)'} & breach ${remGate?.label || 'the 2nd Gate'} within ${gateSystem.syncTimer.toFixed(1)}s!`,
          target: remGate && remGate.open ? { x: remGate.x, y: remGate.y, r: 54, label: 'BREACH NOW!' } : null
        };
      }

      if ((gL && gL.open) || (gR && gR.open)) {
        const openGate = gL && gL.open ? gL : gR;
        return {
          stepLabel: 'OBJ 2 / 3',
          text: `${openGate.label} is OPEN! Enter it to start the 12s Dual-Gate Sync timer — keep the other vessel balancing via Z/X or C/V!`,
          target: { x: openGate.x, y: openGate.y, r: 54, label: 'ENTER OPEN GATE' }
        };
      }

      return {
        stepLabel: 'OBJ 1 / 3',
        text: `Dual Control: Raise Siphon L (Z/X) for Vessel A (${Math.round(vA.target * 100)}%) & lower Siphon R (C/V) for Vessel B (${Math.round(vB.target * 100)}%).`,
        target: null
      };
    }
  }

  ns.TutorialGuide = TutorialGuide;
})(window.HyphaeRush);
