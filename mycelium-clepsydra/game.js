/**
 * Main Game controller and bootstrapper for Hyphae Rush: The Underground Race.
 */
(function (ns) {
  'use strict';

  class Game {
    /**
     * @param {object} elements DOM element references
     */
    constructor(elements) {
      this.config = ns.CONFIG;
      this.canvas = elements.canvas;
      this.ui = elements;

      this.state = this.config.STATES.MENU;
      this.lastTimestamp = 0;
      this.runTime = 0;
      this.rafId = null;

      this.input = new ns.InputManager(this.canvas, {
        width: this.config.CANVAS_WIDTH,
        height: this.config.CANVAS_HEIGHT
      });
      this.player = new ns.Player(
        this.config.CANVAS_WIDTH * 0.5,
        200,
        this.config
      );
      this.environment = new ns.Environment(this.config);
      this.water = new ns.WaterSystem(this.config, this.environment);
      this.gates = new ns.GateAndHazardSystem(this.config, this.environment);
      this.renderer = new ns.Renderer(this.canvas, this.config);

      this._loop = this._loop.bind(this);
      this._bindUI();
      this._bindInputActions();
      this._syncUI();
    }

    _bindUI() {
      this.ui.btnStart.addEventListener('click', () => this.startGame());
      this.ui.btnPause.addEventListener('click', () => this.togglePause());
      this.ui.btnResume.addEventListener('click', () => this.resumeGame());
      this.ui.btnRestart.addEventListener('click', () => this.restartGame());
      this.ui.btnMenu.addEventListener('click', () => this.returnToMenu());

      this.ui.btnWinRestart.addEventListener('click', () => this.restartGame());
      this.ui.btnWinMenu.addEventListener('click', () => this.returnToMenu());
      this.ui.btnLoseRestart.addEventListener('click', () => this.restartGame());
      this.ui.btnLoseMenu.addEventListener('click', () => this.returnToMenu());

      this.ui.btnFlowDown.addEventListener('click', () => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.adjustFlow(-this.config.WATER.FLOW_STEP);
          this._updateHUD();
        }
      });
      this.ui.btnFlowUp.addEventListener('click', () => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.adjustFlow(this.config.WATER.FLOW_STEP);
          this._updateHUD();
        }
      });
      this.ui.btnSiphonToggle.addEventListener('click', () => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.toggleSiphon();
          this._updateHUD();
        }
      });
      this.ui.btnSiphonNext.addEventListener('click', () => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.cycleSiphon();
          this._updateHUD();
        }
      });
    }

    _bindInputActions() {
      this.input.on('start', () => {
        if (this.state === this.config.STATES.MENU) {
          this.startGame();
        }
      });
      this.input.on('pause', () => {
        if (this.state === this.config.STATES.PLAYING || this.state === this.config.STATES.PAUSED) {
          this.togglePause();
        }
      });
      this.input.on('restart', () => {
        const S = this.config.STATES;
        if (this.state === S.PLAYING || this.state === S.PAUSED || this.state === S.WON || this.state === S.LOST) {
          this.restartGame();
        }
      });
      this.input.on('space', () => {
        if (this.state === this.config.STATES.MENU) {
          this.startGame();
        } else if (this.state === this.config.STATES.PLAYING) {
          this.water.toggleSiphon();
          this._updateHUD();
        }
      });
      this.input.on('cycleSiphon', () => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.cycleSiphon();
          this._updateHUD();
        }
      });
      this.input.on('selectSiphon', (idx) => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.selectSiphon(idx);
          this._updateHUD();
        }
      });
      this.input.on('pointerClick', ({ x, y }) => {
        if (this.state === this.config.STATES.PLAYING) {
          const consumed = this.water.handlePointerClick(x, y);
          if (consumed) {
            this.input.suppressSteer();
            this._updateHUD();
          }
        }
      });
      this.input.on('wheel', ({ x, y, deltaY }) => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.handleWheel(x, y, deltaY);
          this._updateHUD();
        }
      });
    }

    /** Start main requestAnimationFrame loop. */
    boot() {
      if (this.rafId !== null) return;
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this._loop);
    }

    _resetLevelState() {
      this.runTime = 0;
      this.player.reset();
      this.environment.reset();
      this.water.reset();
      this.gates.reset();
    }

    startGame() {
      this._resetLevelState();
      this.state = this.config.STATES.PLAYING;
      this._syncUI();
      this._updateHUD();
    }

    pauseGame() {
      if (this.state !== this.config.STATES.PLAYING) return;
      this.state = this.config.STATES.PAUSED;
      this._syncUI();
    }

    resumeGame() {
      if (this.state !== this.config.STATES.PAUSED) return;
      this.state = this.config.STATES.PLAYING;
      this.lastTimestamp = performance.now();
      this._syncUI();
    }

    togglePause() {
      if (this.state === this.config.STATES.PLAYING) {
        this.pauseGame();
      } else if (this.state === this.config.STATES.PAUSED) {
        this.resumeGame();
      }
    }

    restartGame() {
      this._resetLevelState();
      this.state = this.config.STATES.PLAYING;
      this._syncUI();
      this._updateHUD();
    }

    returnToMenu() {
      this._resetLevelState();
      this.state = this.config.STATES.MENU;
      this._syncUI();
    }

    _finishRun(outcome) {
      this.state = outcome.result === 'won' ? this.config.STATES.WON : this.config.STATES.LOST;
      const statsText = `Time: ${this.runTime.toFixed(1)}s · Mistakes: ${this.gates.mistakes}`;
      if (outcome.result === 'won') {
        this.ui.winReason.textContent = outcome.reason;
        this.ui.winStats.textContent = statsText;
      } else {
        this.ui.loseReason.textContent = outcome.reason;
        this.ui.loseStats.textContent = statsText;
      }
      this._syncUI();
    }

    _syncUI() {
      const S = this.config.STATES;
      this.ui.menuOverlay.classList.toggle('hidden', this.state !== S.MENU);
      this.ui.pauseOverlay.classList.toggle('hidden', this.state !== S.PAUSED);
      this.ui.winOverlay.classList.toggle('hidden', this.state !== S.WON);
      this.ui.loseOverlay.classList.toggle('hidden', this.state !== S.LOST);
      this.ui.hud.classList.toggle('hidden', this.state === S.MENU);
    }

    _updateHUD() {
      const vessels = this.environment.vessels;
      const vA = vessels[0];
      const vB = vessels[1];

      this._syncVesselHUD(vA, this.ui.hudVesselA, this.ui.barVesselA, this.ui.tickVesselA);
      this._syncVesselHUD(vB, this.ui.hudVesselB, this.ui.barVesselB, this.ui.tickVesselB);

      const siphon = this.water.getSelectedSiphon();
      this.ui.hudSiphonName.textContent = siphon.label.toUpperCase();
      this.ui.hudSiphonFlow.textContent = `${Math.round(siphon.flowRate * 100)}%`;
      this.ui.btnSiphonToggle.textContent = siphon.active ? 'ON' : 'OFF';

      this.ui.hudVitality.textContent = `${this.gates.vitality} / ${this.config.PLAYER.MAX_VITALITY}`;
      this.ui.hudVitality.classList.toggle('danger', this.gates.vitality === 1);

      const gateOpen = this.gates.gate.open;
      this.ui.hudGate.textContent = gateOpen ? 'OPEN' : 'LOCKED';
      this.ui.hudGate.classList.toggle('matched', gateOpen);
      this.ui.hudGate.classList.toggle('warn', !gateOpen);

      const fb = this.gates.feedback;
      const showFb = fb.timer > 0;
      this.ui.hudFeedback.classList.toggle('hidden', !showFb);
      if (showFb) {
        this.ui.hudFeedback.textContent = fb.text;
        this.ui.hudFeedback.className = `feedback-banner ${fb.tone}`;
      }
    }

    _syncVesselHUD(vessel, textEl, barEl, tickEl) {
      const curPct = Math.round(vessel.fill * 100);
      const tgtPct = Math.round(vessel.target * 100);
      textEl.textContent = `${curPct}% / ${tgtPct}%`;
      textEl.classList.toggle('matched', vessel.matched);
      barEl.style.width = `${curPct}%`;
      barEl.classList.toggle('matched', vessel.matched);
      tickEl.style.left = `${tgtPct}%`;
    }

    _loop(timestamp) {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), this.config.MAX_DT);

      if (this.state !== this.config.STATES.PAUSED) {
        this.environment.update(dt);
      }

      if (this.state === this.config.STATES.PLAYING) {
        this.runTime += dt;
        this.player.update(dt, this.input, {
          width: this.config.CANVAS_WIDTH,
          height: this.config.CANVAS_HEIGHT
        });
        this.water.update(dt, this.player, this.input);
        const outcome = this.gates.update(dt, this.player);
        this._updateHUD();
        if (outcome) {
          this._finishRun(outcome);
        }
      }

      this.renderer.render({
        player: this.player,
        environment: this.environment,
        water: this.water,
        gates: this.gates,
        input: this.input,
        state: this.state
      });

      this.rafId = requestAnimationFrame(this._loop);
    }
  }

  ns.Game = Game;

  document.addEventListener('DOMContentLoaded', () => {
    const elements = {
      canvas: document.getElementById('game-canvas'),
      hud: document.getElementById('hud'),
      hudVitality: document.getElementById('hud-vitality'),
      hudGate: document.getElementById('hud-gate'),
      hudVesselA: document.getElementById('hud-vessel-a'),
      hudVesselB: document.getElementById('hud-vessel-b'),
      barVesselA: document.getElementById('bar-vessel-a'),
      barVesselB: document.getElementById('bar-vessel-b'),
      tickVesselA: document.getElementById('tick-vessel-a'),
      tickVesselB: document.getElementById('tick-vessel-b'),
      hudSiphonName: document.getElementById('hud-siphon-name'),
      hudSiphonFlow: document.getElementById('hud-siphon-flow'),
      hudFeedback: document.getElementById('hud-feedback'),
      btnFlowDown: document.getElementById('btn-flow-down'),
      btnFlowUp: document.getElementById('btn-flow-up'),
      btnSiphonToggle: document.getElementById('btn-siphon-toggle'),
      btnSiphonNext: document.getElementById('btn-siphon-next'),
      menuOverlay: document.getElementById('menu-overlay'),
      pauseOverlay: document.getElementById('pause-overlay'),
      winOverlay: document.getElementById('win-overlay'),
      loseOverlay: document.getElementById('lose-overlay'),
      winReason: document.getElementById('win-reason'),
      winStats: document.getElementById('win-stats'),
      loseReason: document.getElementById('lose-reason'),
      loseStats: document.getElementById('lose-stats'),
      btnStart: document.getElementById('btn-start'),
      btnPause: document.getElementById('btn-pause'),
      btnResume: document.getElementById('btn-resume'),
      btnRestart: document.getElementById('btn-restart'),
      btnMenu: document.getElementById('btn-menu'),
      btnWinRestart: document.getElementById('btn-win-restart'),
      btnWinMenu: document.getElementById('btn-win-menu'),
      btnLoseRestart: document.getElementById('btn-lose-restart'),
      btnLoseMenu: document.getElementById('btn-lose-menu')
    };

    const game = new ns.Game(elements);
    ns.instance = game;
    game.boot();
  });
})(window.HyphaeRush);
