/**
 * HTML5 Canvas renderer for the underground fungal forest, hyphae network,
 * water-drip siphons, vessels, particles, and player spore pod.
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
    }

    /** Draw full frame to canvas with consistent underground bioluminescent theme. */
    render(state) {
      const ctx = this.ctx;
      const env = state.environment;

      this._drawCavernBackdrop(ctx, env);
      this._drawBackgroundSilhouettes(ctx, env);
      this._drawFungalRoots(ctx, env);
      this._drawHyphaeNetwork(ctx, env);
      this._drawVessels(ctx, env);
      this._drawSiphons(ctx, env);
      this._drawDripsAndSplashes(ctx, env);
      this._drawSoilFloor(ctx);
      this._drawCeilingRoots(ctx, env);
      this._drawGlowingMushrooms(ctx, env);
      this._drawParticles(ctx, env);
      this._drawCavernBorder(ctx);

      if (state.input.pointer.down) {
        this._drawPointerTarget(ctx, state.input.pointer.x, state.input.pointer.y);
      }

      this._drawPlayer(ctx, state.player);
    }

    _drawCavernBackdrop(ctx, env) {
      const { width: w, height: h, config } = this;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, config.COLORS.BG_TOP);
      grad.addColorStop(0.55, config.COLORS.BG_MID);
      grad.addColorStop(1, config.COLORS.BG_BOTTOM);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft volumetric bioluminescent haze pools
      const pools = [
        { x: 185, y: 155, r: 170, color: 'rgba(59, 244, 213, 0.08)' },
        { x: 480, y: 310, r: 220, color: 'rgba(107, 229, 255, 0.07)' },
        { x: 775, y: 155, r: 170, color: 'rgba(167, 139, 250, 0.08)' }
      ];
      for (const pool of pools) {
        const pulse = 1 + 0.06 * Math.sin(env.elapsed * 1.4);
        const radGrad = ctx.createRadialGradient(pool.x, pool.y, 10, pool.x, pool.y, pool.r * pulse);
        radGrad.addColorStop(0, pool.color);
        radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, w, h);
      }
    }

    _drawBackgroundSilhouettes(ctx, env) {
      ctx.save();
      for (const s of env.bgSilhouettes) {
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x - s.capR * 0.14, s.y - s.h, s.capR * 0.28, s.h);
        ctx.beginPath();
        ctx.arc(s.x, s.y - s.h, s.capR, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    _drawFungalRoots(ctx, env) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const r of env.roots) {
        ctx.strokeStyle = this.config.COLORS.ROOT_DARK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(r.x1, r.y1);
        ctx.bezierCurveTo(r.cx1, r.cy1, r.cx2, r.cy2, r.x2, r.y2);
        ctx.stroke();

        ctx.strokeStyle = this.config.COLORS.ROOT_VEIN;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawHyphaeNetwork(ctx, env) {
      ctx.save();
      for (const link of env.hyphaeLinks) {
        const sx = link.from.x;
        const sy = link.from.y;
        const ex = link.to.x;
        const ey = link.to.y;

        // Outer bioluminescent sheath
        ctx.strokeStyle = 'rgba(59, 244, 213, 0.26)';
        ctx.lineWidth = 6;
        ctx.shadowColor = this.config.COLORS.HYPHA_GLOW;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(link.cpX, link.cpY, ex, ey);
        ctx.stroke();

        // Inner glowing filament
        ctx.strokeStyle = this.config.COLORS.HYPHA_CORE;
        ctx.lineWidth = 1.8;
        ctx.shadowBlur = 6;
        ctx.stroke();

        // Animated water-flow pulse traveling along the quadratic curve
        const t = link.phase;
        const inv = 1 - t;
        const px = inv * inv * sx + 2 * inv * t * link.cpX + t * t * ex;
        const py = inv * inv * sy + 2 * inv * t * link.cpY + t * t * ey;

        ctx.fillStyle = this.config.COLORS.WATER_TOP;
        ctx.shadowColor = this.config.COLORS.WATER_TOP;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Junction relay nodes
      for (const node of env.junctions) {
        const pulse = 1 + 0.1 * Math.sin(env.elapsed * 3 + node.x * 0.02);
        ctx.fillStyle = '#0c1c2c';
        ctx.strokeStyle = this.config.COLORS.HYPHA_GLOW;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = this.config.COLORS.HYPHA_GLOW;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = this.config.COLORS.HYPHA_CORE;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawSiphons(ctx, env) {
      ctx.save();
      for (const s of env.siphons) {
        const glow = 0.8 + 0.2 * Math.sin(env.elapsed * 3.2 + s.x);

        // Fungal siphon funnel cup
        ctx.shadowColor = this.config.COLORS.WATER_TOP;
        ctx.shadowBlur = 16 * glow;
        ctx.fillStyle = 'rgba(14, 34, 52, 0.92)';
        ctx.strokeStyle = this.config.COLORS.WATER_TOP;
        ctx.lineWidth = 2.4;

        ctx.beginPath();
        ctx.moveTo(s.x - s.radius, s.y - 12);
        ctx.quadraticCurveTo(s.x, s.y + 18, s.x + s.radius, s.y - 12);
        ctx.quadraticCurveTo(s.x, s.y - 4, s.x - s.radius, s.y - 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing rim ring
        ctx.fillStyle = 'rgba(107, 229, 255, 0.24)';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y - 12, s.radius, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Valve core indicator
        ctx.fillStyle = s.active ? this.config.COLORS.HYPHA_GLOW : '#64748b';
        ctx.beginPath();
        ctx.arc(s.x, s.y + 7, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawDripsAndSplashes(ctx, env) {
      ctx.save();
      ctx.fillStyle = this.config.COLORS.WATER_TOP;
      ctx.shadowColor = this.config.COLORS.WATER_TOP;
      ctx.shadowBlur = 10;

      for (const d of env.drips) {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - d.r * 2.1);
        ctx.quadraticCurveTo(d.x + d.r, d.y, d.x, d.y + d.r);
        ctx.quadraticCurveTo(d.x - d.r, d.y, d.x, d.y - d.r * 2.1);
        ctx.fill();
      }

      for (const sp of env.splashes) {
        ctx.strokeStyle = `rgba(107, 229, 255, ${sp.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawVessels(ctx, env) {
      ctx.save();
      for (const v of env.vessels) {
        const left = v.x - v.width * 0.5;
        const top = v.y - v.height * 0.5;
        const radius = 12;

        // Rounded chalice vessel path
        ctx.beginPath();
        ctx.moveTo(left + radius, top);
        ctx.lineTo(left + v.width - radius, top);
        ctx.quadraticCurveTo(left + v.width, top, left + v.width, top + radius);
        ctx.lineTo(left + v.width, top + v.height - radius);
        ctx.quadraticCurveTo(left + v.width, top + v.height, left + v.width - radius, top + v.height);
        ctx.lineTo(left + radius, top + v.height);
        ctx.quadraticCurveTo(left, top + v.height, left, top + v.height - radius);
        ctx.lineTo(left, top + radius);
        ctx.quadraticCurveTo(left, top, left + radius, top);
        ctx.closePath();

        // Glass body
        ctx.fillStyle = this.config.COLORS.VESSEL_GLASS;
        ctx.fill();

        // Clipped animated water interior
        ctx.save();
        ctx.clip();
        const waterHeight = v.height * v.fill;
        const waterTopY = top + v.height - waterHeight;
        const wave = Math.sin(env.elapsed * 3.1 + v.x * 0.05) * 2.5;

        const wGrad = ctx.createLinearGradient(0, waterTopY, 0, top + v.height);
        wGrad.addColorStop(0, this.config.COLORS.WATER_TOP);
        wGrad.addColorStop(1, this.config.COLORS.WATER_DEEP);
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.moveTo(left, top + v.height);
        ctx.lineTo(left, waterTopY);
        ctx.quadraticCurveTo(v.x, waterTopY + wave, left + v.width, waterTopY);
        ctx.lineTo(left + v.width, top + v.height);
        ctx.closePath();
        ctx.fill();

        // Water meniscus highlight
        ctx.strokeStyle = 'rgba(218, 250, 255, 0.8)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(left, waterTopY);
        ctx.quadraticCurveTo(v.x, waterTopY + wave, left + v.width, waterTopY);
        ctx.stroke();
        ctx.restore();

        // Vessel glowing rim
        ctx.strokeStyle = this.config.COLORS.VESSEL_RIM;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = this.config.COLORS.WATER_TOP;
        ctx.shadowBlur = 12;
        ctx.stroke();

        // Target fill level marker line
        const targetY = top + v.height * (1 - v.target);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = this.config.COLORS.TARGET_MARKER;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(left - 6, targetY);
        ctx.lineTo(left + v.width + 6, targetY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Measurement ticks
        ctx.strokeStyle = 'rgba(200, 240, 255, 0.28)';
        ctx.lineWidth = 1;
        for (let tick = 0.25; tick <= 0.75; tick += 0.25) {
          const ty = top + v.height * (1 - tick);
          ctx.beginPath();
          ctx.moveTo(left + 4, ty);
          ctx.lineTo(left + 12, ty);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    _drawSoilFloor(ctx) {
      const { width: w, height: h, config } = this;
      ctx.save();
      ctx.fillStyle = config.COLORS.SOIL_DARK;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h - 56);
      ctx.quadraticCurveTo(w * 0.25, h - 42, w * 0.5, h - 52);
      ctx.quadraticCurveTo(w * 0.75, h - 64, w, h - 48);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = config.COLORS.SOIL_RIM;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, h - 56);
      ctx.quadraticCurveTo(w * 0.25, h - 42, w * 0.5, h - 52);
      ctx.quadraticCurveTo(w * 0.75, h - 64, w, h - 48);
      ctx.stroke();
      ctx.restore();
    }

    _drawCeilingRoots(ctx, env) {
      ctx.save();
      for (const r of env.ceilingRoots) {
        const sway = Math.sin(env.elapsed * 1.1 + r.swayOffset) * 4;
        ctx.strokeStyle = 'rgba(18, 36, 52, 0.9)';
        ctx.lineWidth = r.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r.x, 12);
        ctx.quadraticCurveTo(r.x + sway, 12 + r.len * 0.5, r.x + sway * 1.4, 12 + r.len);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(59, 244, 213, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawGlowingMushrooms(ctx, env) {
      for (const m of env.mushrooms) {
        const pulse = 0.78 + 0.22 * Math.sin(env.elapsed * 2 + m.phase);
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.tilt);

        // Stalk
        ctx.strokeStyle = 'rgba(162, 198, 210, 0.55)';
        ctx.lineWidth = Math.max(3, m.capR * 0.26);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(m.capR * 0.16, -m.h * 0.5, 0, -m.h);
        ctx.stroke();

        // Under-gill glow ellipse
        ctx.fillStyle = m.color;
        ctx.globalAlpha = 0.28 * pulse;
        ctx.beginPath();
        ctx.ellipse(0, -m.h + 2, m.capR * 0.85, m.capR * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Glowing cap dome
        ctx.globalAlpha = 0.72 * pulse;
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 20;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(0, -m.h, m.capR, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        // Bioluminescent spots on cap
        if (m.spots) {
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = '#f8fffd';
          ctx.beginPath();
          ctx.arc(-m.capR * 0.36, -m.h - m.capR * 0.36, Math.max(2, m.capR * 0.11), 0, Math.PI * 2);
          ctx.arc(m.capR * 0.18, -m.h - m.capR * 0.52, Math.max(1.8, m.capR * 0.09), 0, Math.PI * 2);
          ctx.arc(m.capR * 0.44, -m.h - m.capR * 0.22, Math.max(1.5, m.capR * 0.08), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    _drawParticles(ctx, env) {
      ctx.save();
      for (const p of env.particles) {
        const alpha = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawCavernBorder(ctx) {
      const { width: w, height: h } = this;
      ctx.save();
      ctx.strokeStyle = 'rgba(59, 244, 213, 0.26)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#3bf4d5';
      ctx.shadowBlur = 12;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.restore();
    }

    _drawPointerTarget(ctx, x, y) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 190, 77, 0.75)';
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
