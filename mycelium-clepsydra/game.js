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

      this.currentLevelId = 1;
      this.levelDef = ns.LEVELS ? ns.LEVELS[1] : null;
      this.state = this.config.STATES.MENU;
      this.lastTimestamp = 0;
      this.runTime = 0;
      this.timeRemaining = this.levelDef ? this.levelDef.timeLimit : 90;
      this.rafId = null;

      this.input = new ns.InputManager(this.canvas, {
        width: this.config.CANVAS_WIDTH,
        height: this.config.CANVAS_HEIGHT
      });

      const startPos = this.levelDef?.playerStart || { x: this.config.CANVAS_WIDTH * 0.5, y: 200 };
      this.player = new ns.Player(startPos.x, startPos.y, this.config);
      this.environment = new ns.Environment(this.config);
      this.sound = new ns.SoundManager();
      this.water = new ns.WaterSystem(this.config, this.environment);
      this.gates = new ns.GateAndHazardSystem(this.config, this.environment, this.sound);
      this.spores = new ns.SporeHazardSystem(this.config);
      this.gates.spores = this.spores;
      this.pathways = new ns.PathwayHazardSystem(this.config);
      this.barriers = new ns.BarrierSystem(this.config);
      this.scoring = new ns.ScoringSystem();
      this.tutorial = new ns.TutorialGuide();
      this.renderer = new ns.Renderer(this.canvas, this.config);

      this.surgeAnnounced = false;
      this.pressureMultiplier = 1;
      this.recoveriesLeft = 1;
      this.safePos = { x: startPos.x, y: startPos.y };
      this.safeRecordTimer = 0;
      this.vesselHudNodes = [];
      this.siphonHudNodes = [];
      this._hudCache = {};
      this.introAnim = this._createEmptyIntroAnim();
      this.completionAnim = this._createEmptyCompletionAnim();

      this._loop = this._loop.bind(this);
      this._loadCurrentLevel();
      this._bindUI();
      this._bindInputActions();
      this._syncUI();
    }

    _createEmptyIntroAnim() {
      return {
        active: false,
        elapsed: 0,
        progress: 0,
        x: 480,
        y: 162,
        startY: -24,
        endY: 162,
        rings: [],
        ringTimer: 0,
        title: '',
        subtitle: ''
      };
    }

    _createEmptyCompletionAnim() {
      return {
        active: false,
        elapsed: 0,
        progress: 0,
        duration: this.config.COMPLETION_DURATION,
        isFinal: false,
        x: 480,
        y: 478,
        startX: 480,
        startY: 478,
        rings: [],
        sparks: [],
        vesselPositions: [],
        guardianPos: null,
        ringTimer: 0,
        outcome: null
      };
    }

    /** Switch active unlocked level (1..5) and refresh menu/HUD state. */
    selectLevel(levelId, { bypassLock = false } = {}) {
      if (!ns.LEVELS || !ns.LEVELS[levelId]) return false;
      if (!bypassLock && !this.scoring.isLevelUnlocked(levelId)) {
        if (this.ui.menuObjective) {
          this.ui.menuObjective.textContent =
            `Level ${levelId} Locked! Clear Level ${levelId - 1} first (or click Practice: Unlock All).`;
        }
        this.sound.playError();
        return false;
      }
      this.currentLevelId = levelId;
      this._loadCurrentLevel();
      this._syncMenuPicker();
      return true;
    }

    _loadCurrentLevel() {
      this.levelDef = ns.LEVELS ? ns.LEVELS[this.currentLevelId] : null;
      if (this.levelDef?.playerStart) {
        this.player.startX = this.levelDef.playerStart.x;
        this.player.startY = this.levelDef.playerStart.y;
      }
      this.environment.loadLevel(this.levelDef);
      this.gates.loadLevel(this.levelDef);
      this.spores.loadLevel(this.levelDef);
      this.gates.spores = this.spores;
      this.pathways.loadLevel(this.levelDef);
      this.barriers.loadLevel(this.levelDef);
      this.water.reset(this.levelDef);
      this.scoring.reset(this.levelDef);
      this.player.reset();
      this.tutorial.reset(this.currentLevelId);
      this.runTime = 0;
      this.surgeAnnounced = false;
      this.pressureMultiplier = 1;
      this.recoveriesLeft = 1;
      this.safePos = { x: this.player.startX, y: this.player.startY };
      this.safeRecordTimer = 0;
      this._hudCache = {};
      this.timeRemaining = this.levelDef ? this.levelDef.timeLimit : 90;
      this.introAnim = this._createEmptyIntroAnim();
      this.completionAnim = this._createEmptyCompletionAnim();
      this._rebuildVesselHUD();
      this._rebuildSiphonHUD();
      this._syncMenuPicker();
    }

    _rebuildVesselHUD() {
      const container = this.ui.hudVessels;
      if (!container) return;
      container.innerHTML = '';
      this.vesselHudNodes = [];
      const compact = this.environment.vessels.length >= 5;

      for (const v of this.environment.vessels) {
        const pill = document.createElement('div');
        pill.className = compact ? 'hud-pill vessel-pill compact' : 'hud-pill vessel-pill';
        const cap = v.capacity !== undefined ? v.capacity : 1;
        const capL = Math.round(cap * 100);
        pill.title = `${v.label} · Capacity ${capL}L · Target ${Math.round(v.target * 100)}%`;

        const label = document.createElement('span');
        label.className = 'hud-label';
        label.textContent = compact
          ? `${v.shortLabel || v.label}·${capL}L`
          : v.label.toUpperCase();

        const wrap = document.createElement('div');
        wrap.className = 'vessel-bar-wrap';
        const fill = document.createElement('div');
        fill.className = 'vessel-bar-fill';
        const tick = document.createElement('div');
        tick.className = 'vessel-bar-target';
        wrap.appendChild(fill);
        wrap.appendChild(tick);

        const text = document.createElement('span');
        text.className = 'hud-value';

        const trend = document.createElement('span');
        trend.className = 'hud-trend steady';
        trend.textContent = '●';

        pill.appendChild(label);
        pill.appendChild(wrap);
        pill.appendChild(text);
        pill.appendChild(trend);
        container.appendChild(pill);

        this.vesselHudNodes.push({ textEl: text, barEl: fill, tickEl: tick, trendEl: trend });
      }
    }

    _rebuildSiphonHUD() {
      const container = this.ui.hudSiphons;
      if (!container) return;
      container.innerHTML = '';
      this.siphonHudNodes = [];
      const compact = this.environment.siphons.length >= 4;
      const keyHints = [['Z', 'X'], ['C', 'V'], ['B', 'N'], [',', '.']];

      this.environment.siphons.forEach((s, idx) => {
        const pill = document.createElement('div');
        pill.className = compact ? 'hud-pill siphon-controls compact' : 'hud-pill siphon-controls';
        const pair = keyHints[idx] || ['Q', 'E'];

        const label = document.createElement('span');
        label.className = 'hud-label';
        label.textContent = compact ? `S${idx + 1}` : s.label.toUpperCase();

        const flowEl = document.createElement('span');
        flowEl.className = 'hud-value';

        const btnDown = document.createElement('button');
        btnDown.className = 'hud-mini-btn';
        btnDown.type = 'button';
        btnDown.textContent = '−';
        btnDown.title = `Decrease Flow (${pair[0]} / Q)`;
        btnDown.addEventListener('click', () => {
          if (this.state === this.config.STATES.PLAYING) {
            this.water.selectSiphon(idx);
            this.water.adjustFlow(-this.config.WATER.FLOW_STEP, idx);
            this.sound.unlock();
            this.sound.playSiphonClick();
            this.tutorial.notifyPlayerAction();
            this._updateHUD();
          }
        });

        const btnUp = document.createElement('button');
        btnUp.className = 'hud-mini-btn';
        btnUp.type = 'button';
        btnUp.textContent = '+';
        btnUp.title = `Increase Flow (${pair[1]} / E)`;
        btnUp.addEventListener('click', () => {
          if (this.state === this.config.STATES.PLAYING) {
            this.water.selectSiphon(idx);
            this.water.adjustFlow(this.config.WATER.FLOW_STEP, idx);
            this.sound.unlock();
            this.sound.playSiphonClick();
            this.tutorial.notifyPlayerAction();
            this._updateHUD();
          }
        });

        const btnToggle = document.createElement('button');
        btnToggle.className = 'hud-mini-btn';
        btnToggle.type = 'button';
        btnToggle.title = 'Toggle Siphon (Space)';
        btnToggle.addEventListener('click', () => {
          if (this.state === this.config.STATES.PLAYING) {
            this.water.selectSiphon(idx);
            this.water.toggleSiphon(idx);
            this.sound.unlock();
            this.sound.playSiphonClick();
            this.tutorial.notifyPlayerAction();
            this._updateHUD();
          }
        });

        pill.appendChild(label);
        pill.appendChild(flowEl);
        pill.appendChild(btnDown);
        pill.appendChild(btnUp);
        pill.appendChild(btnToggle);
        container.appendChild(pill);

        this.siphonHudNodes.push({ pill, flowEl, btnToggle, btnDown, btnUp });
      });
    }

    _getLevelPickerPairs() {
      return [
        [1, this.ui.btnSelectL1, this.ui.chipMetaL1],
        [2, this.ui.btnSelectL2, this.ui.chipMetaL2],
        [3, this.ui.btnSelectL3, this.ui.chipMetaL3],
        [4, this.ui.btnSelectL4, this.ui.chipMetaL4],
        [5, this.ui.btnSelectL5, this.ui.chipMetaL5]
      ];
    }

    _syncMenuPicker() {
      for (const [lvlId, btn, metaEl] of this._getLevelPickerPairs()) {
        const unlocked = this.scoring.isLevelUnlocked(lvlId);
        const rec = this.scoring.getBestRecord(lvlId);
        if (btn) {
          btn.classList.toggle('active', this.currentLevelId === lvlId);
          btn.classList.toggle('locked', !unlocked);
          btn.classList.toggle('cleared', Boolean(rec));
        }
        this._syncLevelRecordMeta(lvlId, metaEl, unlocked, rec);
      }

      if (this.ui.menuCampaignStatus) {
        const summary = this.scoring.getCampaignSummary(5);
        const crown = summary.championshipUnlocked ? ' · ★ CHAMPION' : '';
        this.ui.menuCampaignStatus.textContent =
          `Campaign Progress: ${summary.levelsCleared} / ${summary.totalLevels} Cleared · Total Score: ${summary.totalScore} pts${crown}`;
      }
      if (this.ui.btnUnlockAll) {
        this.ui.btnUnlockAll.textContent = this.scoring.unlockAll
          ? 'Practice: Unlocked (Lock Campaign)'
          : 'Practice: Unlock All';
      }
      if (this.ui.btnStart) {
        this.ui.btnStart.textContent = `Start Level ${this.currentLevelId}`;
      }
      if (this.ui.hudLevelLabel) {
        this.ui.hudLevelLabel.textContent = `LEVEL ${this.currentLevelId}`;
      }
      if (this.ui.hudPhase && this.levelDef) {
        this.ui.hudPhase.textContent = this.levelDef.name;
      }

      if (this.ui.menuObjective) {
        const objectives = {
          1: 'Level 1 Objective: Learn water-drip siphon flow to match Vessel A (65%) & Vessel B (50%), then enter the Mycelial Gate before time runs out!',
          2: 'Level 2 Objective: Balance Vessel A (72%) in Lane 1 & Vessel B (42%) in Lane 2 simultaneously, then breach both Emerald & Amber Gates within 12s!',
          3: 'Level 3 Objective: Time Cyan/Amber/Red barriers to balance Vessels A (76%), C (56%) & B (34%), avoid moving & dead-end spores, and enter the Gate in Cyan Phase!',
          4: 'Level 4 Objective: Redirect water across 4 Vessels (A 68%, B 44%, C 58%, D 74%), dodge barrier combos, and breach 1:West → 2:East → 3:Abyssal Nexus in sequence!',
          5: 'Level 5 Objective: Master 5 varied Clepsydras (115s limit, max 5 mistakes), outwit the Ancient Guardian, dodge Red/Amber/Cyan barriers, and sync 1:West → 2:East → 3:Grand Gate in Cyan Phase!'
        };
        this.ui.menuObjective.textContent = objectives[this.currentLevelId] || objectives[1];
      }
    }

    _syncLevelRecordMeta(levelId, el, unlocked = true, rec = this.scoring.getBestRecord(levelId)) {
      if (!el) return;
      if (!unlocked) {
        el.textContent = `Locked · Clear LVL ${levelId - 1}`;
      } else if (!rec) {
        el.textContent = 'Best: —';
      } else {
        el.textContent = `★ ${rec.bestScore} pts · ${rec.bestTime.toFixed(1)}s`;
      }
    }

    _toggleMute() {
      const muted = this.sound.toggleMute();
      if (this.ui.btnSound) {
        this.ui.btnSound.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
      }
      if (!muted) {
        this.sound.unlock();
        this.sound.playSiphonClick();
      }
    }

    _bindUI() {
      this.ui.btnStart.addEventListener('click', () => {
        this.sound.unlock();
        this.startGame();
      });
      if (this.ui.btnUnlockAll) {
        this.ui.btnUnlockAll.addEventListener('click', () => {
          this.scoring.toggleUnlockAll();
          if (!this.scoring.isLevelUnlocked(this.currentLevelId)) {
            this.selectLevel(1, { bypassLock: true });
          } else {
            this._syncMenuPicker();
          }
        });
      }
      if (this.ui.btnSound) {
        this.ui.btnSound.addEventListener('click', () => this._toggleMute());
      }
      this.ui.btnPause.addEventListener('click', () => this.togglePause());
      this.ui.btnResume.addEventListener('click', () => this.resumeGame());
      this.ui.btnRestart.addEventListener('click', () => this.restartGame());
      this.ui.btnMenu.addEventListener('click', () => this.returnToMenu());

      for (const [lvlId, btn] of this._getLevelPickerPairs()) {
        if (btn) {
          btn.addEventListener('click', () => this.selectLevel(lvlId));
        }
      }
      if (this.ui.btnWinNext) {
        this.ui.btnWinNext.addEventListener('click', () => {
          const nextId = this.currentLevelId + 1;
          if (ns.LEVELS && ns.LEVELS[nextId]) {
            this.selectLevel(nextId, { bypassLock: true });
            this.startGame();
          }
        });
      }

      this.ui.btnWinRestart.addEventListener('click', () => this.restartGame());
      this.ui.btnWinMenu.addEventListener('click', () => this.returnToMenu());
      if (this.ui.btnLoseRecover) {
        this.ui.btnLoseRecover.addEventListener('click', () => this.recoverFromFailure());
      }
      this.ui.btnLoseRestart.addEventListener('click', () => this.restartGame());
      this.ui.btnLoseMenu.addEventListener('click', () => this.returnToMenu());

      this.ui.btnTutorialHide.addEventListener('click', () => {
        this.tutorial.setDismissed(true);
        this._updateHUD();
      });
      this.ui.btnTips.addEventListener('click', () => {
        this.tutorial.setDismissed(!this.tutorial.dismissed);
        this._updateHUD();
      });
    }

    _bindInputActions() {
      this.input.on('start', () => {
        if (this.state === this.config.STATES.MENU) {
          this.startGame();
        } else if (this.state === this.config.STATES.INTRO) {
          this._finishIntroAnimation();
        }
      });
      this.input.on('pause', () => {
        if (this.state === this.config.STATES.PLAYING || this.state === this.config.STATES.PAUSED) {
          this.togglePause();
        }
      });
      this.input.on('toggleMute', () => {
        this._toggleMute();
      });
      this.input.on('restart', () => {
        const S = this.config.STATES;
        if (
          this.state === S.INTRO ||
          this.state === S.PLAYING ||
          this.state === S.PAUSED ||
          this.state === S.COMPLETING ||
          this.state === S.WON ||
          this.state === S.LOST
        ) {
          this.restartGame();
        }
      });
      this.input.on('space', () => {
        if (this.state === this.config.STATES.MENU) {
          this.startGame();
        } else if (this.state === this.config.STATES.INTRO) {
          this._finishIntroAnimation();
        } else if (this.state === this.config.STATES.PLAYING) {
          this.water.toggleSiphon();
          this.tutorial.notifyPlayerAction();
          this._updateHUD();
        }
      });
      this.input.on('cycleSiphon', () => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.cycleSiphon();
          this.tutorial.notifyPlayerAction();
          this._updateHUD();
        }
      });
      this.input.on('selectSiphon', (idx) => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.selectSiphon(idx);
          this.tutorial.notifyPlayerAction();
          this._updateHUD();
        }
      });
      this.input.on('redirectWater', () => {
        if (this.state === this.config.STATES.PLAYING) {
          const res = this.water.cycleDiverter();
          if (res) {
            this.sound.unlock();
            this.sound.playSiphonClick();
            this.gates.pushFeedback(
              `${res.junction.label || 'Diverter'}: Water redirected ${res.mode.toUpperCase()}!`,
              'info',
              { x: res.junction.x, y: res.junction.y },
              `FLOW: ${res.mode.toUpperCase()}`
            );
            this._updateHUD();
          }
        }
      });
      this.input.on('pointerClick', ({ x, y }) => {
        this.sound.unlock();
        if (this.state === this.config.STATES.INTRO) {
          this.input.suppressSteer();
          this._finishIntroAnimation();
          return;
        }
        if (this.state === this.config.STATES.PLAYING) {
          const consumed = this.water.handlePointerClick(x, y);
          if (consumed) {
            this.input.suppressSteer();
            this.sound.playSiphonClick();
            if (this.water.lastRedirect) {
              const res = this.water.lastRedirect;
              this.gates.pushFeedback(
                `${res.junction.label || 'Diverter'}: Water redirected ${res.mode.toUpperCase()}!`,
                'info',
                { x: res.junction.x, y: res.junction.y },
                `FLOW: ${res.mode.toUpperCase()}`
              );
            }
            this.tutorial.notifyPlayerAction();
            this._updateHUD();
          }
        }
      });
      this.input.on('wheel', ({ x, y, deltaY }) => {
        if (this.state === this.config.STATES.PLAYING) {
          this.water.handleWheel(x, y, deltaY);
          this.tutorial.notifyPlayerAction();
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

    startGame({ skipIntro = false } = {}) {
      this._loadCurrentLevel();
      this.lastTimestamp = performance.now();
      if (this.levelDef?.hasIntro && !skipIntro) {
        this._startIntroAnimation();
      } else {
        this.state = this.config.STATES.PLAYING;
      }
      this._syncUI();
      this._updateHUD();
    }

    _startIntroAnimation() {
      this.state = this.config.STATES.INTRO;
      this.player.x = this.player.startX;
      this.player.y = -24;
      this.player.angle = Math.PI * 0.5;
      this.introAnim = {
        active: true,
        elapsed: 0,
        progress: 0,
        x: this.player.startX,
        y: this.player.startY,
        startY: -24,
        endY: this.player.startY,
        rings: [{ r: 18, alpha: 0.9 }],
        ringTimer: 0,
        title: `LEVEL ${this.currentLevelId} · ${this.levelDef.name.toUpperCase()}`,
        subtitle: this.levelDef.subtitle || 'Final Championship'
      };
      this.sound.playGateOpen();
    }

    _updateIntroAnimation(dt) {
      const anim = this.introAnim;
      anim.elapsed += dt;
      anim.progress = Math.min(1, anim.elapsed / this.config.INTRO_DURATION);

      const ease = 1 - Math.pow(1 - anim.progress, 3);
      this.player.x = anim.x;
      this.player.y = anim.startY + (anim.endY - anim.startY) * ease;
      this.player.pulsePhase += dt * 6;

      anim.ringTimer += dt;
      if (anim.ringTimer >= 0.42) {
        anim.ringTimer = 0;
        anim.rings.push({ r: 14, alpha: 0.85 });
      }
      for (let i = anim.rings.length - 1; i >= 0; i--) {
        anim.rings[i].r += 140 * dt;
        anim.rings[i].alpha -= 0.75 * dt;
        if (anim.rings[i].alpha <= 0) anim.rings.splice(i, 1);
      }

      if (anim.progress >= 1) {
        this._finishIntroAnimation();
      }
    }

    _finishIntroAnimation() {
      this.introAnim.active = false;
      this.player.x = this.player.startX;
      this.player.y = this.player.startY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.state = this.config.STATES.PLAYING;
      this.lastTimestamp = performance.now();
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
      this.startGame({ skipIntro: true });
    }

    /** Recover from collision/timeout failure back to last safe position once per run. */
    recoverFromFailure() {
      if (this.state !== this.config.STATES.LOST || this.recoveriesLeft <= 0) return;
      this.recoveriesLeft -= 1;
      this.player.x = this.safePos.x;
      this.player.y = this.safePos.y;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.trail = [];
      this.gates.outcome = null;
      this.gates.vitality = Math.max(2, Math.min(this.config.PLAYER.MAX_VITALITY, 2));
      this.gates.invulnTimer = 1.6;
      if (this.gates.maxMistakes > 0) {
        this.gates.mistakes = Math.min(this.gates.mistakes, Math.max(0, this.gates.maxMistakes - 2));
      }
      if (this.timeRemaining < 15) {
        this.timeRemaining = 15;
      }
      this.scoring.liveScore = Math.max(0, this.scoring.liveScore - 150);
      this.gates.pushFeedback(
        'Recovered at last safe checkpoint! Stay clear of spore hazards.',
        'info',
        { x: this.player.x, y: this.player.y },
        'RECOVERED!'
      );
      this.state = this.config.STATES.PLAYING;
      this.lastTimestamp = performance.now();
      this._syncUI();
      this._updateHUD();
    }

    returnToMenu() {
      this._loadCurrentLevel();
      this.state = this.config.STATES.MENU;
      this._syncUI();
    }

    _startCompletionAnimation(outcome) {
      this.state = this.config.STATES.COMPLETING;
      this.sound.playWin();
      const gate = outcome.lastGate || this.gates.gate;
      const isFinal = Boolean(this.levelDef?.isFinalLevel);
      const colors = isFinal
        ? ['#fbbf24', '#fde68a', '#3bf4d5', '#4ade80', '#c084fc']
        : ['#4ade80', '#3bf4d5', '#ffbe4d', '#a7fff0'];
      const sparks = [];
      const sparkCount = isFinal ? 64 : 36;
      for (let i = 0; i < sparkCount; i++) {
        const ang = (i / sparkCount) * Math.PI * 2 + Math.random() * 0.25;
        const speed = (isFinal ? 95 : 70) + Math.random() * 190;
        sparks.push({
          x: gate.x,
          y: gate.y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          r: (isFinal ? 2.5 : 2) + Math.random() * 3.2,
          life: 1,
          color: colors[i % colors.length]
        });
      }

      let guardianPos = null;
      if (isFinal && this.spores?.guardian) {
        this.spores.guardian.banished = true;
        guardianPos = { x: this.spores.guardian.x, y: this.spores.guardian.y };
        for (let k = 0; k < 24; k++) {
          const ang = (k / 24) * Math.PI * 2;
          const speed = 60 + Math.random() * 140;
          sparks.push({
            x: guardianPos.x,
            y: guardianPos.y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            r: 2.4 + Math.random() * 2.5,
            life: 1,
            color: k % 2 === 0 ? '#fde68a' : '#c084fc'
          });
        }
      }

      const duration = isFinal
        ? (this.config.FINAL_COMPLETION_DURATION || 2.3)
        : this.config.COMPLETION_DURATION;

      this.completionAnim = {
        active: true,
        elapsed: 0,
        progress: 0,
        duration,
        isFinal,
        x: gate.x,
        y: gate.y,
        startX: this.player.x,
        startY: this.player.y,
        rings: [{ r: 16, alpha: 0.95 }],
        sparks,
        vesselPositions: isFinal
          ? this.environment.vessels.map((v) => ({ x: v.x, y: v.y - v.height * 0.35 }))
          : [],
        guardianPos,
        ringTimer: 0,
        outcome
      };
      this.gates.pushFeedback(
        isFinal
          ? 'Ancient Guardian Vanquished! Ascending through the Grand Clepsydra Gate!'
          : `Level ${this.currentLevelId} Complete! Ascending through the Mycelial Gate!`,
        'success'
      );
      this._updateHUD();
    }

    _updateCompletionAnimation(dt) {
      const anim = this.completionAnim;
      anim.elapsed += dt;
      const dur = anim.duration || this.config.COMPLETION_DURATION;
      anim.progress = Math.min(1, anim.elapsed / dur);

      const ease = 1 - Math.pow(1 - anim.progress, 3);
      this.player.x = anim.startX + (anim.x - anim.startX) * ease;
      this.player.y = anim.startY + (anim.y - anim.startY) * ease;
      this.player.angle += dt * 10;

      if (this.spores?.guardian?.banished) {
        this.spores.guardian.banishProgress = Math.min(1, anim.progress * 1.35);
      }

      anim.ringTimer += dt;
      if (anim.ringTimer >= 0.32) {
        anim.ringTimer = 0;
        anim.rings.push({ r: 14, alpha: 0.9 });
      }
      for (let i = anim.rings.length - 1; i >= 0; i--) {
        anim.rings[i].r += 165 * dt;
        anim.rings[i].alpha -= 0.9 * dt;
        if (anim.rings[i].alpha <= 0) anim.rings.splice(i, 1);
      }

      for (let i = anim.sparks.length - 1; i >= 0; i--) {
        const sp = anim.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        sp.life -= 0.85 * dt;
        if (sp.life <= 0) anim.sparks.splice(i, 1);
      }

      if (anim.progress >= 1) {
        anim.active = false;
        this._finishRun(anim.outcome);
      }
    }

    _finishRun(outcome) {
      this.state = outcome.result === 'won' ? this.config.STATES.WON : this.config.STATES.LOST;
      if (outcome.result === 'won') {
        const tol = this.levelDef?.targetTolerance || this.config.WATER.TARGET_TOLERANCE;
        const breakdown = this.scoring.finalizeWin({
          levelId: this.currentLevelId,
          runTime: this.runTime,
          timeRemaining: this.timeRemaining,
          parTime: this.levelDef?.parTime || 45,
          vessels: this.environment.vessels,
          tolerance: tol,
          mistakes: this.gates.mistakes,
          timePenaltyTotal: this.gates.timePenaltyTotal,
          extraScorePenalty: this.gates.scorePenaltyTotal
        });

        const isFinal = Boolean(this.levelDef?.isFinalLevel);
        if (this.ui.winBadge) {
          this.ui.winBadge.textContent = isFinal ? 'CHAMPIONSHIP UNLOCKED' : 'GATE BREACHED';
          this.ui.winBadge.className = isFinal ? 'badge badge-champion' : 'badge badge-win';
        }
        if (this.ui.winTitle) {
          this.ui.winTitle.textContent = isFinal
            ? 'Grand Championship Complete!'
            : `Level ${this.currentLevelId} Complete!`;
        }
        if (this.ui.winChampionBanner) {
          this.ui.winChampionBanner.classList.toggle('hidden', !isFinal);
          if (isFinal) {
            const summary = this.scoring.getCampaignSummary(5);
            this.ui.winChampionBanner.textContent =
              `Ancient Clepsydra Mastered! Ancient Fungal Guardian Banished · Levels Cleared: ${summary.levelsCleared}/${summary.totalLevels} · Campaign Score: ${summary.totalScore} pts`;
          }
        }
        if (this.ui.btnWinNext) {
          const hasNext = Boolean(ns.LEVELS && ns.LEVELS[this.currentLevelId + 1]);
          this.ui.btnWinNext.style.display = hasNext ? '' : 'none';
        }
        this.ui.winReason.textContent = outcome.reason;
        this.ui.winStats.textContent =
          `Time: ${breakdown.runTime.toFixed(1)}s (Best: ${breakdown.bestTime.toFixed(1)}s) · Mistakes: ${this.gates.mistakes}`;

        if (this.ui.winBreakdown) {
          const rows = [
            ['Water Match & Gate Score', `+${breakdown.baseAndMatch}`],
            ['Accuracy Precision Bonus', `+${breakdown.precisionBonus}`],
            ['Remaining Time Bonus', `+${breakdown.timeBonus}`]
          ];
          if (breakdown.parBonus > 0) rows.push(['Fast-Clear Par Bonus', `+${breakdown.parBonus}`]);
          if (breakdown.flawlessBonus > 0) rows.push(['Flawless Run Bonus', `+${breakdown.flawlessBonus}`]);
          if (breakdown.mistakePenalty > 0) rows.push(['Mistake Penalty', `-${breakdown.mistakePenalty}`]);
          if (breakdown.timingPenaltyScore > 0) rows.push([`Timing Penalty (-${breakdown.timePenaltyTotal.toFixed(1)}s)`, `-${breakdown.timingPenaltyScore}`]);
          rows.push(['Final Score', `${breakdown.totalScore} pts (Best: ${breakdown.bestScore})`]);

          this.ui.winBreakdown.innerHTML = rows
            .map(([label, val], idx) => {
              const cls = idx === rows.length - 1 ? 'score-row total' : 'score-row';
              return `<div class="${cls}"><span>${label}</span><span>${val}</span></div>`;
            })
            .join('');
        }
        this._syncMenuPicker();
      } else {
        this.sound.playLose();
        const statsText = `Time: ${this.runTime.toFixed(1)}s · Score: ${this.scoring.liveScore} · Mistakes: ${this.gates.mistakes}`;
        this.ui.loseReason.textContent = outcome.reason;
        this.ui.loseStats.textContent = statsText;
        if (this.ui.btnLoseRecover) {
          this.ui.btnLoseRecover.style.display = this.recoveriesLeft > 0 ? '' : 'none';
          this.ui.btnLoseRecover.textContent = `Recover Safe Point (${this.recoveriesLeft} left)`;
        }
        if (this.ui.loseTip) {
          if (this.currentLevelId === 5) {
            this.ui.loseTip.textContent = 'Tip: Avoid vessel overflows/dry-outs (-3s & 1 mistake toward the 5-mistake limit), wait for Cyan Phase, and sync 1:West → 2:East → 3:Grand Gate within 22s!';
          } else if (this.currentLevelId === 4) {
            this.ui.loseTip.textContent = 'Tip: Redirect Diverter Valves (Click / F) to split water across Vessels A–D, cross collapsing fungal bridges quickly, and breach 1:West → 2:East → 3:Abyssal Nexus within 18s!';
          } else if (this.currentLevelId === 3) {
            this.ui.loseTip.textContent = 'Tip: Steady Siphon W near ~42% and Siphon E near ~32%, wait for Cyan Phase + Red Barrier drop, and avoid dead-end alcoves!';
          } else if (this.currentLevelId === 2 && this.gates.incorrectGateOpenings > 0) {
            this.ui.loseTip.textContent = 'Tip: Only enter a Gate after its lane vessel reaches its amber target line, then breach the 2nd Gate within 12s!';
          } else if (this.timeRemaining <= 0) {
            this.ui.loseTip.textContent = this.currentLevelId === 2
              ? 'Tip: Hold X / Z (Siphon L) and C / V (Siphon R) simultaneously to balance both lanes faster!'
              : 'Tip: Hold E / Q near a siphon or click + / − to adjust flow faster.';
          } else {
            this.ui.loseTip.textContent = 'Tip: Steer cleanly around pulsing crimson Dormant Spore Dead-Ends.';
          }
        }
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
      if (this.ui.btnPause) {
        this.ui.btnPause.textContent = this.state === S.PAUSED ? 'Resume' : 'Pause';
      }
      if (this.ui.btnTips) {
        this.ui.btnTips.style.display = '';
        this.ui.btnTips.textContent = this.currentLevelId >= 2 ? 'Goals' : 'Tips';
      }
    }

    _setCachedText(key, el, value) {
      if (!el || this._hudCache[key] === value) return;
      this._hudCache[key] = value;
      el.textContent = value;
    }

    _updateHUD() {
      const vessels = this.environment.vessels;
      for (let i = 0; i < vessels.length; i++) {
        const node = this.vesselHudNodes[i];
        if (node) {
          this._syncVesselHUD(i, vessels[i], node);
        }
      }

      const siphons = this.environment.siphons;
      for (let i = 0; i < siphons.length; i++) {
        const node = this.siphonHudNodes[i];
        if (!node) continue;
        const s = siphons[i];
        const isSel = this.water.selectedIndex === i;
        if (this._hudCache[`sSel${i}`] !== isSel) {
          this._hudCache[`sSel${i}`] = isSel;
          node.pill.classList.toggle('selected', isSel);
        }
        this._setCachedText(`sFlow${i}`, node.flowEl, `${Math.round(s.flowRate * 100)}%`);
        this._setCachedText(`sAct${i}`, node.btnToggle, s.active ? 'ON' : 'OFF');
      }

      const secs = Math.ceil(Math.max(0, this.timeRemaining));
      const timerKey = `${secs}`;
      if (this._hudCache.timer !== timerKey) {
        this._hudCache.timer = timerKey;
        this.ui.hudTimer.textContent = `${secs}s`;
        this.ui.hudTimer.classList.toggle('warn', secs <= 20 && secs > 10);
        this.ui.hudTimer.classList.toggle('danger', secs <= 10);
      }

      if (this.ui.hudScore) {
        this._setCachedText('score', this.ui.hudScore, `${this.scoring.liveScore}`);
      }

      const vitText = this.gates.maxMistakes > 0
        ? `${this.gates.vitality}/${this.config.PLAYER.MAX_VITALITY} · M:${this.gates.mistakes}/${this.gates.maxMistakes}`
        : `${this.gates.vitality} / ${this.config.PLAYER.MAX_VITALITY}`;
      if (this._hudCache.vit !== vitText) {
        this._hudCache.vit = vitText;
        this.ui.hudVitality.textContent = vitText;
        const vitDanger = this.gates.vitality === 1 ||
          (this.gates.maxMistakes > 0 && this.gates.mistakes >= this.gates.maxMistakes - 1);
        this.ui.hudVitality.classList.toggle('danger', vitDanger);
      }

      if (this.gates.gatesList.length > 1) {
        if (this.gates.syncActive) {
          const syncStr = `SYNC ${this.gates.syncTimer.toFixed(1)}s`;
          if (this._hudCache.gate !== syncStr) {
            this._hudCache.gate = syncStr;
            this.ui.hudGate.textContent = syncStr;
            this.ui.hudGate.classList.toggle('matched', this.gates.syncTimer > 4);
            this.ui.hudGate.classList.toggle('danger', this.gates.syncTimer <= 4);
            this.ui.hudGate.classList.remove('warn');
          }
        } else {
          const summary = this.gates.gatesList
            .map((g) => `${g.shortLabel}:${g.breached ? 'SYNC' : (g.open ? 'OPEN' : 'LOCK')}`)
            .join(' ');
          if (this._hudCache.gate !== summary) {
            this._hudCache.gate = summary;
            const anyOpen = this.gates.gatesList.some((g) => g.open);
            this.ui.hudGate.textContent = summary;
            this.ui.hudGate.classList.toggle('matched', anyOpen);
            this.ui.hudGate.classList.toggle('warn', !anyOpen);
            this.ui.hudGate.classList.remove('danger');
          }
        }
      } else {
        const gateOpen = this.gates.gate.open;
        const pState = this.gates.gate.phaseState;
        const gateStr = this.gates.colorPhase.enabled && !gateOpen
          ? (pState === 'red' ? 'RED LOCK' : (pState === 'amber' ? 'WARN' : 'LOCKED'))
          : (gateOpen ? 'OPEN' : 'LOCKED');
        if (this._hudCache.gate !== gateStr) {
          this._hudCache.gate = gateStr;
          this.ui.hudGate.textContent = gateStr;
          if (this.gates.colorPhase.enabled && !gateOpen) {
            this.ui.hudGate.classList.toggle('danger', pState === 'red');
            this.ui.hudGate.classList.toggle('warn', pState !== 'red');
            this.ui.hudGate.classList.remove('matched');
          } else {
            this.ui.hudGate.classList.toggle('matched', gateOpen);
            this.ui.hudGate.classList.toggle('warn', !gateOpen);
            this.ui.hudGate.classList.remove('danger');
          }
        }
      }

      if (this.ui.hudColorPhasePill) {
        const cp = this.gates.colorPhase;
        const cpKey = cp.enabled ? `${cp.current}:${cp.timer.toFixed(1)}` : 'off';
        if (this._hudCache.cp !== cpKey) {
          this._hudCache.cp = cpKey;
          this.ui.hudColorPhasePill.classList.toggle('hidden', !cp.enabled);
          if (cp.enabled) {
            this.ui.hudColorDot.className = `phase-dot ${cp.current}`;
            this.ui.hudColorPhase.textContent = `${cp.current.toUpperCase()} · ${cp.timer.toFixed(1)}s`;
            this.ui.hudColorPhase.classList.toggle('danger', cp.current === 'red');
            this.ui.hudColorPhase.classList.toggle('warn', cp.current === 'amber');
            this.ui.hudColorPhase.classList.toggle('matched', cp.current === 'cyan');
          }
        }
      }

      const showTut = this.state === this.config.STATES.PLAYING;
      const prompt = showTut ? this.tutorial.getCurrentPrompt(this.environment, this.gates) : null;
      const tutKey = prompt ? `${prompt.stepLabel}|${prompt.text}` : 'none';
      if (this._hudCache.tut !== tutKey) {
        this._hudCache.tut = tutKey;
        this.ui.hudTutorial.classList.toggle('hidden', !prompt);
        if (prompt) {
          this.ui.tutorialStep.textContent = prompt.stepLabel;
          this.ui.tutorialText.textContent = prompt.text;
        }
      }

      const fb = this.gates.feedback;
      const showFb = fb.timer > 0;
      const fbKey = showFb ? `${fb.tone}|${fb.text}` : 'none';
      if (this._hudCache.fb !== fbKey) {
        this._hudCache.fb = fbKey;
        this.ui.hudFeedback.classList.toggle('hidden', !showFb);
        if (showFb) {
          this.ui.hudFeedback.textContent = fb.text;
          this.ui.hudFeedback.className = `feedback-banner ${fb.tone}`;
        }
      }
    }

    _syncVesselHUD(idx, vessel, node) {
      const curPct = Math.round(vessel.fill * 100);
      const tgtPct = Math.round(vessel.target * 100);
      const trend = vessel.trend || 'steady';
      const key = `${curPct}|${tgtPct}|${vessel.matched}|${trend}`;
      if (this._hudCache[`v${idx}`] === key) return;
      this._hudCache[`v${idx}`] = key;

      node.textEl.textContent = `${curPct}% / ${tgtPct}%`;
      node.textEl.classList.toggle('matched', vessel.matched);
      node.barEl.style.width = `${curPct}%`;
      node.barEl.classList.toggle('matched', vessel.matched);
      node.tickEl.style.left = `${tgtPct}%`;

      if (node.trendEl) {
        node.trendEl.textContent = trend === 'up' ? '▲' : (trend === 'down' ? '▼' : '●');
        node.trendEl.className = `hud-trend ${trend}`;
      }
    }

    _loop(timestamp) {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), this.config.MAX_DT);

      if (this.state !== this.config.STATES.PAUSED) {
        this.environment.update(dt);
        if (typeof this.sound.updateMusic === 'function') {
          this.sound.updateMusic(dt, {
            state: this.state,
            levelId: this.currentLevelId,
            urgent: this.timeRemaining <= 25
          });
        }
      }

      if (this.state === this.config.STATES.PLAYING) {
        this.runTime += dt;
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);

        // Escalate seepage pressure during late-race surge window
        const surgeThresh = this.levelDef?.surgeThreshold || 0;
        const surgeBoost = this.levelDef?.surgeMaxBoost || 0;
        if (surgeThresh > 0 && this.timeRemaining <= surgeThresh) {
          const ratio = 1 - Math.max(0, this.timeRemaining) / surgeThresh;
          this.pressureMultiplier = 1 + ratio * surgeBoost;
          if (!this.surgeAnnounced) {
            this.surgeAnnounced = true;
            this.gates.pushFeedback(
              'Canopy Surge! Seepage pressure rising — race to finish!',
              'warn'
            );
          }
        } else {
          this.pressureMultiplier = 1;
        }
        this.water.setPressureMultiplier(this.pressureMultiplier);

        this.player.update(dt, this.input, {
          width: this.config.CANVAS_WIDTH,
          height: this.config.CANVAS_HEIGHT
        });
        this.barriers.update(dt);
        this.spores.update(dt, this.player);
        this.pathways.update(dt, this.player);
        this.water.update(dt, this.player, this.input, this.barriers);

        // Save safe recovery position periodically when clear of hazards
        this.safeRecordTimer += dt;
        if (this.safeRecordTimer >= 0.45) {
          this.safeRecordTimer = 0;
          const nearDanger = this.spores.hazards.some((h) => h.warningLevel > 0.25);
          if (!nearDanger) {
            this.safePos = { x: this.player.x, y: this.player.y };
          }
        }

        let outcome = this.gates.update(dt, this.player);
        if (!outcome) {
          outcome = this.barriers.resolveCollisions(this.player, this.gates);
        }
        if (!outcome) {
          outcome = this.pathways.resolveCollisions(this.player, this.gates);
        }
        if (!outcome) {
          const margin = this.player.radius + 18;
          this.player.x = Math.max(margin, Math.min(this.config.CANVAS_WIDTH - margin, this.player.x));
          this.player.y = Math.max(margin, Math.min(this.config.CANVAS_HEIGHT - margin, this.player.y));
        }

        const timePen = this.gates.consumePendingTimePenalty();
        if (timePen > 0) {
          this.timeRemaining = Math.max(0, this.timeRemaining - timePen);
        }

        const tol = this.levelDef?.targetTolerance || this.config.WATER.TARGET_TOLERANCE;
        this.scoring.update(dt, this.environment.vessels, this.gates.gatesList, tol);
        if (!outcome && this.timeRemaining <= 0) {
          outcome = this.gates.triggerTimeOut();
        }
        this.tutorial.update(dt, {
          player: this.player,
          environment: this.environment,
          gates: this.gates
        });
        this._updateHUD();

        if (outcome) {
          if (outcome.result === 'won') {
            this._startCompletionAnimation(outcome);
          } else {
            this._finishRun(outcome);
          }
        }
      } else if (this.state === this.config.STATES.INTRO) {
        this._updateIntroAnimation(dt);
      } else if (this.state === this.config.STATES.COMPLETING) {
        this._updateCompletionAnimation(dt);
      }

      const tutorialPrompt = this.state === this.config.STATES.PLAYING
        ? this.tutorial.getCurrentPrompt(this.environment, this.gates)
        : null;

      this.renderer.render({
        player: this.player,
        environment: this.environment,
        water: this.water,
        gates: this.gates,
        spores: this.spores,
        pathways: this.pathways,
        barriers: this.barriers,
        input: this.input,
        tutorialPrompt,
        introAnim: this.introAnim,
        completionAnim: this.completionAnim,
        pressureMultiplier: this.pressureMultiplier,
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
      hudLevelLabel: document.getElementById('hud-level-label'),
      hudPhase: document.getElementById('hud-phase'),
      hudTimer: document.getElementById('hud-timer'),
      hudScore: document.getElementById('hud-score'),
      hudVitality: document.getElementById('hud-vitality'),
      hudGate: document.getElementById('hud-gate'),
      hudColorPhasePill: document.getElementById('hud-color-phase-pill'),
      hudColorDot: document.getElementById('hud-color-dot'),
      hudColorPhase: document.getElementById('hud-color-phase'),
      hudVessels: document.getElementById('hud-vessels'),
      hudSiphons: document.getElementById('hud-siphons'),
      hudTutorial: document.getElementById('hud-tutorial'),
      tutorialStep: document.getElementById('tutorial-step'),
      tutorialText: document.getElementById('tutorial-text'),
      btnTutorialHide: document.getElementById('btn-tutorial-hide'),
      btnTips: document.getElementById('btn-tips'),
      hudFeedback: document.getElementById('hud-feedback'),
      menuOverlay: document.getElementById('menu-overlay'),
      pauseOverlay: document.getElementById('pause-overlay'),
      winOverlay: document.getElementById('win-overlay'),
      loseOverlay: document.getElementById('lose-overlay'),
      winBadge: document.getElementById('win-badge'),
      winTitle: document.getElementById('win-title'),
      winChampionBanner: document.getElementById('win-champion-banner'),
      winReason: document.getElementById('win-reason'),
      winStats: document.getElementById('win-stats'),
      winBreakdown: document.getElementById('win-breakdown'),
      loseReason: document.getElementById('lose-reason'),
      loseStats: document.getElementById('lose-stats'),
      loseTip: document.getElementById('lose-tip'),
      menuCampaignStatus: document.getElementById('menu-campaign-status'),
      menuObjective: document.getElementById('menu-objective'),
      chipMetaL1: document.getElementById('chip-meta-l1'),
      chipMetaL2: document.getElementById('chip-meta-l2'),
      chipMetaL3: document.getElementById('chip-meta-l3'),
      chipMetaL4: document.getElementById('chip-meta-l4'),
      chipMetaL5: document.getElementById('chip-meta-l5'),
      btnSelectL1: document.getElementById('btn-select-l1'),
      btnSelectL2: document.getElementById('btn-select-l2'),
      btnSelectL3: document.getElementById('btn-select-l3'),
      btnSelectL4: document.getElementById('btn-select-l4'),
      btnSelectL5: document.getElementById('btn-select-l5'),
      btnStart: document.getElementById('btn-start'),
      btnUnlockAll: document.getElementById('btn-unlock-all'),
      btnSound: document.getElementById('btn-sound'),
      btnPause: document.getElementById('btn-pause'),
      btnResume: document.getElementById('btn-resume'),
      btnRestart: document.getElementById('btn-restart'),
      btnMenu: document.getElementById('btn-menu'),
      btnWinNext: document.getElementById('btn-win-next'),
      btnWinRestart: document.getElementById('btn-win-restart'),
      btnWinMenu: document.getElementById('btn-win-menu'),
      btnLoseRecover: document.getElementById('btn-lose-recover'),
      btnLoseRestart: document.getElementById('btn-lose-restart'),
      btnLoseMenu: document.getElementById('btn-lose-menu')
    };

    const game = new ns.Game(elements);
    ns.instance = game;
    game.boot();
  });
})(window.HyphaeRush);
