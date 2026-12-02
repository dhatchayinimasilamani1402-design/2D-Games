/**
 * HTML5 Canvas renderer for the underground fungal forest environment, ambient spores, and player pod.
 */
(function (ns) {
  'use strict';

  class Renderer {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {object} config
     */
    constructor(canvas, config) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.config = config;
      this.width = config.CANVAS_WIDTH;
      this.height = config.CANVAS_HEIGHT;
      this.ambientSpores = this._createAmbientSpores(46);
      this.hyphaVeins = this._createHyphaVeins(16);
      this.mushrooms = this._createFungalFlora();
      this.elapsed = 0;
    }

    /** Pre-generate floating bioluminescent spore motes. */
    _createAmbientSpores(count) {
      const motes = [];
      for (let i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1 + Math.random() * 2.4,
          vx: (Math.random() - 0.5) * 14,
          vy: -6 - Math.random() * 14,
          phase: Math.random() * Math.PI * 2
        });
      }
      return motes;
    }

    /** Pre-generate organic underground mycelial roots/veins. */
    _createHyphaVeins(count) {
      const veins = [];
      for (let i = 0; i < count; i++) {
        const startX = (i / count) * this.width;
        const startY = i % 2 === 0 ? 0 : this.height;
        const cpX = startX + (Math.random() - 0.5) * 220;
        const cpY = this.height * (0.25 + Math.random() * 0.5);
        const endX = startX + (Math.random() - 0.5) * 280;
        const endY = i % 2 === 0 ? this.height : 0;
        veins.push({ startX, startY, cpX, cpY, endX, endY });
      }
      return veins;
    }

    /** Pre-generate background bioluminescent mushroom clusters along cavern floor. */
    _createFungalFlora() {
      const palette = [
        this.config.COLORS.MUSHROOM_CYAN,
        this.config.COLORS.MUSHROOM_AMBER,
        this.config.COLORS.MUSHROOM_VIOLET
      ];
      return [
        { x: 75, y: 584, h: 48, capR: 26, tilt: -0.1, color: palette[0], phase: 0.2 },
        { x: 112, y: 584, h: 32, capR: 17, tilt: 0.14, color: palette[2], phase: 1.4 },
        { x: 245, y: 584, h: 28, capR: 15, tilt: -0.06, color: palette[1], phase: 2.3 },
        { x: 720, y: 584, h: 34, capR: 18, tilt: 0.08, color: palette[2], phase: 0.8 },
        { x: 842, y: 584, h: 54, capR: 30, tilt: -0.12, color: palette[0], phase: 1.9 },
        { x: 885, y: 584, h: 36, capR: 19, tilt: 0.15, color: palette[1], phase: 2.8 }
      ];
    }

    /** Advance ambient particle and glow animations. */
    update(dt) {
      this.elapsed += dt;
      for (const mote of this.ambientSpores) {
        mote.x += mote.vx * dt;
        mote.y += mote.vy * dt;
        mote.phase += dt * 2.4;
        if (mote.y < -10) mote.y = this.height + 10;
        if (mote.x < -10) mote.x = this.width + 10;
        if (mote.x > this.width + 10) mote.x = -10;
      }
    }

    /** Draw full frame to canvas. */
    render(state) {
      const ctx = this.ctx;
      const { width, height } = this;

      this._drawCavernBackdrop(ctx, width, height);
      this._drawFungalFlora(ctx);
      this._drawCavernBorder(ctx, width, height);
      this._drawAmbientSpores(ctx);

      if (state.input.pointer.down) {
        this._drawPointerTarget(ctx, state.input.pointer.x, state.input.pointer.y);
      }

      this._drawPlayer(ctx, state.player);
    }

    _drawCavernBackdrop(ctx, w, h) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, this.config.COLORS.BG_TOP);
      grad.addColorStop(0.55, this.config.COLORS.BG_MID);
      grad.addColorStop(1, this.config.COLORS.BG_BOTTOM);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle mycelial root veins
      ctx.save();
      ctx.strokeStyle = this.config.COLORS.GRID_VEIN;
      ctx.lineWidth = 1.5;
      for (const v of this.hyphaVeins) {
        ctx.beginPath();
        ctx.moveTo(v.startX, v.startY);
        ctx.quadraticCurveTo(v.cpX, v.cpY, v.endX, v.endY);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawFungalFlora(ctx) {
      for (const m of this.mushrooms) {
        const glowAlpha = 0.25 + 0.12 * Math.sin(this.elapsed * 1.8 + m.phase);
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.tilt);

        // Stalk
        ctx.strokeStyle = 'rgba(135, 168, 180, 0.35)';
        ctx.lineWidth = Math.max(3, m.capR * 0.26);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(m.capR * 0.15, -m.h * 0.5, 0, -m.h);
        ctx.stroke();

        // Bioluminescent cap
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 16;
        ctx.fillStyle = m.color;
        ctx.globalAlpha = glowAlpha + 0.3;
        ctx.beginPath();
        ctx.arc(0, -m.h, m.capR, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }

    _drawCavernBorder(ctx, w, h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(59, 244, 213, 0.25)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#3bf4d5';
      ctx.shadowBlur = 12;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.restore();
    }

    _drawAmbientSpores(ctx) {
      ctx.save();
      for (const mote of this.ambientSpores) {
        const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(mote.phase));
        ctx.fillStyle = `rgba(114, 247, 184, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawPointerTarget(ctx, x, y) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 190, 77, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    _drawPlayer(ctx, player) {
      // Bioluminescent trail
      ctx.save();
      for (let i = 0; i < player.trail.length; i++) {
        const node = player.trail[i];
        const ratio = (i + 1) / player.trail.length;
        ctx.fillStyle = `rgba(59, 244, 213, ${(node.life * 0.28 * ratio).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, player.radius * 0.72 * ratio, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Player pod with directional nose & pulse aura
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);

      const pulse = 1 + Math.sin(player.pulsePhase) * 0.08;
      ctx.shadowColor = this.config.COLORS.PLAYER_GLOW;
      ctx.shadowBlur = 20;

      ctx.fillStyle = 'rgba(59, 244, 213, 0.26)';
      ctx.beginPath();
      ctx.arc(0, 0, player.radius * 1.45 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = this.config.COLORS.PLAYER_CORE;
      ctx.strokeStyle = this.config.COLORS.PLAYER_GLOW;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(player.radius * 1.25, 0);
      ctx.quadraticCurveTo(0, -player.radius * 0.95, -player.radius, -player.radius * 0.55);
      ctx.quadraticCurveTo(-player.radius * 0.6, 0, -player.radius, player.radius * 0.55);
      ctx.quadraticCurveTo(0, player.radius * 0.95, player.radius * 1.25, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = this.config.COLORS.PLAYER_RING;
      ctx.beginPath();
      ctx.arc(-2, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  ns.Renderer = Renderer;
})(window.HyphaeRush);
