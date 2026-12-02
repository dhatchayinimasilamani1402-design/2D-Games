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
      this.rafId = null;

      this.input = new ns.InputManager(this.canvas, {
        width: this.config.CANVAS_WIDTH,
        height: this.config.CANVAS_HEIGHT
      });
      this.player = new ns.Player(
        this.config.CANVAS_WIDTH * 0.5,
        this.config.CANVAS_HEIGHT * 0.38,
        this.config
      );
      this.environment = new ns.Environment(this.config);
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
        if (this.state === this.config.STATES.PLAYING || this.state === this.config.STATES.PAUSED) {
          this.restartGame();
        }
      });
    }

    /** Start main requestAnimationFrame loop. */
    boot() {
      if (this.rafId !== null) return;
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this._loop);
    }

    startGame() {
      this.player.reset();
      this.environment.reset();
      this.state = this.config.STATES.PLAYING;
      this._syncUI();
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
      this.player.reset();
      this.environment.reset();
      this.state = this.config.STATES.PLAYING;
      this._syncUI();
    }

    returnToMenu() {
      this.player.reset();
      this.environment.reset();
      this.state = this.config.STATES.MENU;
      this._syncUI();
    }

    _syncUI() {
      const S = this.config.STATES;
      this.ui.menuOverlay.classList.toggle('hidden', this.state !== S.MENU);
      this.ui.pauseOverlay.classList.toggle('hidden', this.state !== S.PAUSED);
      this.ui.hud.classList.toggle('hidden', this.state === S.MENU);
    }

    _updateHUD() {
      this.ui.hudSpeed.textContent = `${this.player.getSpeed()} px/s`;
      this.ui.hudInput.textContent = this.player.inputMode;
    }

    _loop(timestamp) {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), this.config.MAX_DT);

      if (this.state !== this.config.STATES.PAUSED) {
        this.environment.update(dt);
      }

      if (this.state === this.config.STATES.PLAYING) {
        this.player.update(dt, this.input, {
          width: this.config.CANVAS_WIDTH,
          height: this.config.CANVAS_HEIGHT
        });
        this._updateHUD();
      }

      this.renderer.render({
        player: this.player,
        environment: this.environment,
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
      hudSpeed: document.getElementById('hud-speed'),
      hudInput: document.getElementById('hud-input'),
      menuOverlay: document.getElementById('menu-overlay'),
      pauseOverlay: document.getElementById('pause-overlay'),
      btnStart: document.getElementById('btn-start'),
      btnPause: document.getElementById('btn-pause'),
      btnResume: document.getElementById('btn-resume'),
      btnRestart: document.getElementById('btn-restart'),
      btnMenu: document.getElementById('btn-menu')
    };

    const game = new ns.Game(elements);
    ns.instance = game;
    game.boot();
  });
})(window.HyphaeRush);
