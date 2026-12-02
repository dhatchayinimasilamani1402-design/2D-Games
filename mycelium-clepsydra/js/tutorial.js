/**
 * Interactive first-time player tutorial guide for Level 1 (Fungal Awakening).
 */
(function (ns) {
  'use strict';

  class TutorialGuide {
    constructor() {
      this.dismissed = false;
      this.reset();
    }

    /** Reset tutorial progress to Step 1 on level start/restart. */
    reset() {
      this.step = 0;
      this.hasMovedOrAdjusted = false;
      this.pulse = 0;
    }

    /** Toggle tutorial banner visibility without affecting gameplay. */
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
        // Gate sealed again because water drifted — remind player to re-balance
        this.step = 2;
      }
    }

    /** Return current step prompt and optional canvas highlight target. */
    getCurrentPrompt(environment, gate) {
      if (this.dismissed) return null;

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
  }

  ns.TutorialGuide = TutorialGuide;
})(window.HyphaeRush);
