/**
 * Procedural Web Audio API synthesizer for game feedback (zero external asset dependencies).
 */
(function (ns) {
  'use strict';

  const LEVEL_SCALES = {
    1: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0],
    2: [246.94, 293.66, 329.63, 392.0, 440.0, 493.88],
    3: [196.0, 233.08, 261.63, 293.66, 349.23, 392.0],
    4: [174.61, 207.65, 233.08, 261.63, 311.13, 349.23],
    5: [164.81, 196.0, 220.0, 246.94, 293.66, 329.63]
  };
  const ARPEGGIO_PATTERN = [0, 2, 4, 3, 5, 2, 1, 4];

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicTimer = 0;
      this.musicStep = 0;
    }

    /** Lazily create/resume AudioContext on first user interaction. */
    unlock() {
      if (this.muted) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.ctx) {
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
          this.ctx.resume();
        }
      } catch (_) {
        // Ignore audio restrictions in headless/locked environments
      }
    }

    /** Toggle audio mute state. */
    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    /**
     * Advance adaptive procedural subterranean background music on frame delta.
     * Plays only during active states when unlocked and unmuted.
     */
    updateMusic(dt, { state = 'menu', levelId = 1, urgent = false } = {}) {
      if (this.muted || !this.ctx || (state !== 'playing' && state !== 'intro')) return;
      const interval = urgent ? 0.34 : Math.max(0.38, 0.56 - (levelId - 1) * 0.035);
      this.musicTimer += dt;
      if (this.musicTimer < interval) return;
      this.musicTimer -= interval;

      const scale = LEVEL_SCALES[levelId] || LEVEL_SCALES[1];
      const noteIdx = ARPEGGIO_PATTERN[this.musicStep % ARPEGGIO_PATTERN.length];
      const freq = scale[noteIdx % scale.length];

      // Gentle crystalline pulse note
      this._playTone({
        freq,
        endFreq: freq * 0.995,
        duration: interval * 0.88,
        type: levelId >= 4 ? 'triangle' : 'sine',
        gain: 0.022
      });

      // Subterranean root bass note every 4th step
      if (this.musicStep % 4 === 0) {
        this._playTone({
          freq: scale[0] * 0.5,
          duration: interval * 3.4,
          type: 'sine',
          gain: 0.03
        });
      }
      this.musicStep += 1;
    }

    /** Play a smooth frequency envelope tone. */
    _playTone({ freq = 440, endFreq = null, duration = 0.16, type = 'sine', gain = 0.09, delay = 0 }) {
      if (this.muted || !this.ctx) return;
      try {
        const t0 = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const amp = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        if (endFreq !== null) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + duration);
        }

        amp.gain.setValueAtTime(0.0001, t0);
        amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
        amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

        osc.connect(amp);
        amp.connect(this.ctx.destination);
        osc.start(t0);
        osc.stop(t0 + duration + 0.02);
      } catch (_) {
        // Ignore Web Audio errors
      }
    }

    playSiphonClick() {
      this._playTone({ freq: 660, endFreq: 820, duration: 0.07, type: 'sine', gain: 0.05 });
    }

    playPhaseChange(phase) {
      if (phase === 'red') {
        this._playTone({ freq: 185, endFreq: 110, duration: 0.24, type: 'triangle', gain: 0.10 });
      } else if (phase === 'amber') {
        this._playTone({ freq: 440, endFreq: 520, duration: 0.14, type: 'sine', gain: 0.08 });
        this._playTone({ freq: 440, endFreq: 520, duration: 0.14, type: 'sine', gain: 0.06, delay: 0.15 });
      } else if (phase === 'cyan') {
        this._playTone({ freq: 587, endFreq: 880, duration: 0.22, type: 'sine', gain: 0.10 });
      }
    }

    playGateOpen() {
      this._playTone({ freq: 523.25, duration: 0.18, type: 'sine', gain: 0.08 });
      this._playTone({ freq: 659.25, duration: 0.20, type: 'sine', gain: 0.08, delay: 0.07 });
      this._playTone({ freq: 783.99, duration: 0.26, type: 'sine', gain: 0.09, delay: 0.14 });
    }

    playError() {
      this._playTone({ freq: 190, endFreq: 120, duration: 0.22, type: 'sawtooth', gain: 0.07 });
    }

    playWin() {
      this._playTone({ freq: 523.25, duration: 0.15, type: 'triangle', gain: 0.09 });
      this._playTone({ freq: 659.25, duration: 0.15, type: 'triangle', gain: 0.09, delay: 0.1 });
      this._playTone({ freq: 783.99, duration: 0.18, type: 'triangle', gain: 0.09, delay: 0.2 });
      this._playTone({ freq: 1046.5, duration: 0.35, type: 'triangle', gain: 0.10, delay: 0.3 });
    }

    playLose() {
      this._playTone({ freq: 330, endFreq: 220, duration: 0.22, type: 'sawtooth', gain: 0.07 });
      this._playTone({ freq: 220, endFreq: 130, duration: 0.32, type: 'sawtooth', gain: 0.07, delay: 0.2 });
    }
  }

  ns.SoundManager = SoundManager;
})(window.HyphaeRush);
