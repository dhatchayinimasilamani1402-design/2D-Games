/**
 * HTML5 Canvas renderer for the underground fungal forest, hyphae network,
 * water-drip siphons, vessels, interactive gate, spore dead-ends, and feedback.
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
      this._drawTempleAtmosphere(ctx, env);
      this._drawAnimatedFronds(ctx, env);
      this._drawAnimatedPolyps(ctx, env);
      this._drawBackgroundSilhouettes(ctx, env);
      this._drawGiantMushrooms(ctx, env);
      this._drawDeadEndZones(ctx, env, state.spores);
      this._drawCollapsingPaths(ctx, env, state.pathways);
      this._drawFungalRoots(ctx, env);
      this._drawLaneWalls(ctx, env);
      this._drawBlockedRoutes(ctx, env, state.pathways);
      this._drawHyphaeNetwork(ctx, env, state.water);
      this._drawBarriers(ctx, env, state.barriers);
      this._drawDualGateSyncLink(ctx, env, state.gates);
      this._drawGates(ctx, env, state.gates);
      this._drawDeadEnds(ctx, env, state.spores || state.gates.deadEnds);
      this._drawVessels(ctx, env);
      this._drawSiphons(ctx, env, state.water);
      this._drawDripsAndSplashes(ctx, env);
      this._drawSoilFloor(ctx);
      this._drawCeilingRoots(ctx, env);
      this._drawGlowingMushrooms(ctx, env);
      this._drawParticles(ctx, env);
      this._drawCavernBorder(ctx, state.pressureMultiplier);

      if (state.input.pointer.down && !state.input.pointer.steerSuppressed) {
        this._drawPointerTarget(ctx, state.input.pointer.x, state.input.pointer.y);
      }

      this._drawPlayer(ctx, state.player, state.gates.invulnTimer, state.completionAnim);
      this._drawColorPhaseIndicator(ctx, env, state.gates);
      this._drawTutorialTarget(ctx, state.tutorialPrompt, env.elapsed);
      this._drawCompletionFX(ctx, state.completionAnim);
      this._drawCinematicIntro(ctx, env, state.introAnim);
      this._drawPopups(ctx, state.gates.popups);
      this._drawScreenFlash(ctx, state.gates.screenFlash);
    }

    _drawCavernBackdrop(ctx, env) {
      const { width: w, height: h, config } = this;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (env.bgTheme === 'split_mycelium') {
        grad.addColorStop(0, '#050611');
        grad.addColorStop(0.55, '#0b1224');
        grad.addColorStop(1, '#14172b');
      } else if (env.bgTheme === 'sporestorm') {
        grad.addColorStop(0, '#09040f');
        grad.addColorStop(0.55, '#160b24');
        grad.addColorStop(1, '#1f0d1e');
      } else if (env.bgTheme === 'deep_hyphae') {
        grad.addColorStop(0, '#02040b');
        grad.addColorStop(0.5, '#071226');
        grad.addColorStop(1, '#0d1b31');
      } else if (env.bgTheme === 'ancient_temple') {
        grad.addColorStop(0, '#05040b');
        grad.addColorStop(0.45, '#0d1122');
        grad.addColorStop(1, '#1c1526');
      } else {
        grad.addColorStop(0, config.COLORS.BG_TOP);
        grad.addColorStop(0.55, config.COLORS.BG_MID);
        grad.addColorStop(1, config.COLORS.BG_BOTTOM);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const pools = env.bgTheme === 'split_mycelium'
        ? [
            { x: 220, y: 260, r: 260, color: 'rgba(59, 244, 213, 0.09)' },
            { x: 740, y: 260, r: 260, color: 'rgba(167, 139, 250, 0.10)' },
            { x: 480, y: 470, r: 190, color: 'rgba(255, 190, 77, 0.06)' }
          ]
        : (env.bgTheme === 'sporestorm'
          ? [
              { x: 165, y: 185, r: 210, color: 'rgba(59, 244, 213, 0.08)' },
              { x: 480, y: 340, r: 245, color: 'rgba(244, 63, 94, 0.09)' },
              { x: 795, y: 185, r: 210, color: 'rgba(245, 158, 11, 0.08)' }
            ]
          : (env.bgTheme === 'deep_hyphae'
            ? [
                { x: 140, y: 220, r: 220, color: 'rgba(56, 189, 248, 0.09)' },
                { x: 480, y: 290, r: 270, color: 'rgba(59, 244, 213, 0.09)' },
                { x: 820, y: 220, r: 220, color: 'rgba(192, 132, 252, 0.09)' }
              ]
            : (env.bgTheme === 'ancient_temple'
              ? [
                  { x: 480, y: 260, r: 300, color: 'rgba(255, 190, 77, 0.09)' },
                  { x: 180, y: 220, r: 220, color: 'rgba(59, 244, 213, 0.08)' },
                  { x: 780, y: 220, r: 220, color: 'rgba(167, 139, 250, 0.09)' }
                ]
              : [
                  { x: 185, y: 155, r: 170, color: 'rgba(59, 244, 213, 0.08)' },
                  { x: 480, y: 310, r: 220, color: 'rgba(107, 229, 255, 0.07)' },
                  { x: 775, y: 155, r: 170, color: 'rgba(167, 139, 250, 0.08)' }
                ])));
      for (const pool of pools) {
        const pulse = 1 + 0.06 * Math.sin(env.elapsed * 1.4);
        const radGrad = ctx.createRadialGradient(pool.x, pool.y, 10, pool.x, pool.y, pool.r * pulse);
        radGrad.addColorStop(0, pool.color);
        radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, w, h);
      }

      if (env.bgTheme === 'split_mycelium') {
        ctx.save();
        ctx.font = '700 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(114, 247, 184, 0.5)';
        ctx.fillText('LANE 1 · EMERALD CASCADE', 225, 42);
        ctx.fillStyle = 'rgba(255, 190, 77, 0.5)';
        ctx.fillText('LANE 2 · AMBER VAULT', 735, 42);
        ctx.fillStyle = 'rgba(167, 255, 240, 0.45)';
        ctx.fillText('⇄ CROSSOVER', 480, 48);
        ctx.fillText('⇄ CROSSOVER', 480, 424);
        ctx.restore();
      }
    }

    _drawTempleAtmosphere(ctx, env) {
      if (env.bgTheme !== 'ancient_temple') return;
      const w = this.width;
      const h = this.height;
      ctx.save();

      // Sacred slanting temple light shafts
      const shafts = [
        { topX: 260, botX: 170, width: 95, alpha: 0.045 },
        { topX: 480, botX: 480, width: 130, alpha: 0.06 },
        { topX: 700, botX: 790, width: 95, alpha: 0.045 }
      ];
      for (const s of shafts) {
        const pulse = 0.8 + 0.2 * Math.sin(env.elapsed * 1.4 + s.topX * 0.01);
        const grad = ctx.createLinearGradient(s.topX, 16, s.botX, h - 50);
        grad.addColorStop(0, `rgba(255, 215, 130, ${(s.alpha * pulse).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 215, 130, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(s.topX - s.width * 0.35, 16);
        ctx.lineTo(s.topX + s.width * 0.35, 16);
        ctx.lineTo(s.botX + s.width * 0.85, h - 46);
        ctx.lineTo(s.botX - s.width * 0.85, h - 46);
        ctx.closePath();
        ctx.fill();
      }

      // Ancient rotating Clepsydra sanctum rune rings in background center
      const cx = w * 0.5;
      const cy = 290;
      ctx.strokeStyle = 'rgba(255, 190, 77, 0.14)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 148, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(env.elapsed * 0.12);
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = 'rgba(59, 244, 213, 0.16)';
      ctx.beginPath();
      ctx.arc(0, 0, 122, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.restore();
    }

    _drawGiantMushrooms(ctx, env) {
      if (env.bgTheme !== 'ancient_temple' || !env.giantMushrooms) return;
      for (const m of env.giantMushrooms) {
        const pulse = 0.82 + 0.18 * Math.sin(env.elapsed * 1.6 + m.phase);
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.tilt);

        // Fluted temple mushroom stalk
        ctx.strokeStyle = 'rgba(216, 198, 172, 0.32)';
        ctx.lineWidth = Math.max(8, m.capR * 0.24);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(m.capR * 0.18, -m.h * 0.52, 0, -m.h);
        ctx.stroke();

        // Radiant under-gill aura
        ctx.fillStyle = m.color;
        ctx.globalAlpha = 0.22 * pulse;
        ctx.beginPath();
        ctx.ellipse(0, -m.h + 4, m.capR * 0.92, m.capR * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();

        // Giant glowing cap
        ctx.globalAlpha = 0.54 * pulse;
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 24;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(0, -m.h, m.capR, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        // Ancient glowing runes/spots on cap
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.55 * pulse;
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(-m.capR * 0.4, -m.h - m.capR * 0.34, m.capR * 0.08, 0, Math.PI * 2);
        ctx.arc(0, -m.h - m.capR * 0.55, m.capR * 0.09, 0, Math.PI * 2);
        ctx.arc(m.capR * 0.42, -m.capR * 0.28 - m.h, m.capR * 0.07, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    _drawAnimatedFronds(ctx, env) {
      ctx.save();
      for (const f of env.bgFronds) {
        const sway = Math.sin(env.elapsed * f.speed + f.phase) * 18;
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.quadraticCurveTo(f.x + f.curve + sway * 0.5, f.y - f.height * 0.55, f.x + sway, f.y - f.height);
        ctx.stroke();

        // Bioluminescent frond tip
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x + sway, f.y - f.height, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawAnimatedPolyps(ctx, env) {
      ctx.save();
      ctx.shadowBlur = 0;
      for (const p of env.bgPolyps) {
        const pulse = 0.65 + 0.35 * Math.sin(env.elapsed * 2.2 + p.phase);
        const color = p.lane === 'right' && env.bgTheme === 'split_mycelium'
          ? this.config.COLORS.MUSHROOM_AMBER
          : this.config.COLORS.MUSHROOM_CYAN;
        const radius = p.r * (0.9 + 0.2 * pulse);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.1 * pulse;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.32 * pulse;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawLaneWalls(ctx, env) {
      if (!env.laneWalls || env.laneWalls.length === 0) return;
      ctx.save();
      for (const w of env.laneWalls) {
        this._roundRectPath(ctx, w.x, w.y, w.width, w.height, 10);
        if (w.style === 'spine') {
          ctx.fillStyle = '#0e1b2d';
          ctx.strokeStyle = 'rgba(59, 244, 213, 0.45)';
          ctx.shadowColor = 'rgba(59, 244, 213, 0.35)';
          ctx.shadowBlur = 12;
        } else if (w.style === 'temple') {
          ctx.fillStyle = '#1c1826';
          ctx.strokeStyle = 'rgba(255, 190, 77, 0.62)';
          ctx.shadowColor = 'rgba(255, 190, 77, 0.35)';
          ctx.shadowBlur = 12;
        } else if (w.style === 'pillar') {
          ctx.fillStyle = '#1b1429';
          ctx.strokeStyle = 'rgba(255, 190, 77, 0.52)';
          ctx.shadowColor = 'rgba(167, 139, 250, 0.35)';
          ctx.shadowBlur = 10;
        } else {
          ctx.fillStyle = '#0f2328';
          ctx.strokeStyle = 'rgba(114, 247, 184, 0.45)';
          ctx.shadowColor = 'rgba(59, 244, 213, 0.25)';
          ctx.shadowBlur = 8;
        }
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();

        // Inner organic fungal vein accent
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (w.width > w.height) {
          ctx.moveTo(w.x + 12, w.y + w.height * 0.5);
          ctx.lineTo(w.x + w.width - 12, w.y + w.height * 0.5);
        } else {
          ctx.moveTo(w.x + w.width * 0.5, w.y + 12);
          ctx.lineTo(w.x + w.width * 0.5, w.y + w.height - 12);
        }
        ctx.stroke();
      }
      ctx.restore();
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

    _drawHyphaeNetwork(ctx, env, water = null) {
      ctx.save();
      for (const link of env.hyphaeLinks) {
        const sx = link.from.x;
        const sy = link.from.y;
        const ex = link.to.x;
        const ey = link.to.y;
        const flow = link.flow || 0;
        const throttled = Boolean(link.throttled);
        const isChannel = Boolean(link.channel);
        const boosted = Boolean(link.boosted);
        const diverted = Boolean(link.diverted);

        ctx.strokeStyle = throttled
          ? 'rgba(245, 158, 11, 0.25)'
          : (boosted
            ? 'rgba(74, 222, 128, 0.52)'
            : (isChannel
              ? `rgba(107, 229, 255, ${(0.18 + flow * 0.36).toFixed(2)})`
              : `rgba(59, 244, 213, ${(0.12 + flow * 0.32).toFixed(2)})`));
        ctx.lineWidth = throttled
          ? 3
          : (diverted ? 2.2 : (boosted ? 8 + flow * 4 : (isChannel ? 6.5 + flow * 5 : 3.5 + flow * 3.8)));
        ctx.shadowColor = throttled ? '#f59e0b' : (boosted ? '#4ade80' : (isChannel ? this.config.COLORS.WATER_TOP : this.config.COLORS.HYPHA_GLOW));
        ctx.shadowBlur = throttled || diverted ? 4 : 6 + flow * 12;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(link.cpX, link.cpY, ex, ey);
        ctx.stroke();

        ctx.strokeStyle = throttled
          ? 'rgba(251, 191, 36, 0.55)'
          : (flow > 0.02 ? this.config.COLORS.HYPHA_CORE : 'rgba(130, 165, 178, 0.35)');
        ctx.lineWidth = diverted ? 1 : 1.4 + flow * 1.2;
        ctx.shadowBlur = 4;
        if (throttled) ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (flow > 0.02) {
          const t = link.phase;
          const inv = 1 - t;
          const px = inv * inv * sx + 2 * inv * t * link.cpX + t * t * ex;
          const py = inv * inv * sy + 2 * inv * t * link.cpY + t * t * ey;

          ctx.fillStyle = boosted ? '#86efac' : this.config.COLORS.WATER_TOP;
          ctx.shadowColor = boosted ? '#4ade80' : this.config.COLORS.WATER_TOP;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(px, py, (diverted ? 2 : 3) + Math.min(3.5, flow * 2.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 0; i < env.junctions.length; i++) {
        const node = env.junctions[i];
        const pulse = 1 + 0.08 * Math.sin(env.elapsed * 3 + node.x * 0.02);
        const isDiverter = Boolean(node.diverter);
        const isHovered = water && water.hoveredDiverter === i;
        const isNear = water && water.nearDiverter === i;

        if (isDiverter && (isHovered || isNear)) {
          ctx.strokeStyle = 'rgba(255, 190, 77, 0.78)';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius + 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.fillStyle = isDiverter ? '#12263c' : '#0c1c2c';
        ctx.strokeStyle = isDiverter ? '#ffbe4d' : this.config.COLORS.HYPHA_GLOW;
        ctx.lineWidth = isDiverter ? 2.6 : 2.2;
        ctx.shadowColor = isDiverter ? '#ffbe4d' : this.config.COLORS.HYPHA_GLOW;
        ctx.shadowBlur = isDiverter ? 14 : 12;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (isDiverter) {
          const modes = node.modes || ['left', 'split', 'right'];
          const mode = modes[node.modeIndex || 0] || 'split';
          const arrow = mode === 'left' ? '◀' : (mode === 'right' ? '▶' : '⬌');
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fef3c7';
          ctx.font = '700 12px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(arrow, node.x, node.y + 0.5);

          ctx.font = '700 9px "Segoe UI", sans-serif';
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = mode === 'split' ? '#bae6fd' : '#fde68a';
          ctx.fillText(mode.toUpperCase(), node.x, node.y - node.radius - 6);
        } else {
          ctx.fillStyle = this.config.COLORS.HYPHA_CORE;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _roundRectPath(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    _drawBarriers(ctx, env, barrierSystem) {
      if (!barrierSystem || !barrierSystem.barriers || barrierSystem.barriers.length === 0) return;

      for (const b of barrierSystem.barriers) {
        const meta = b.meta;
        const horizontal = b.width >= b.height;
        const p1 = horizontal
          ? { x: b.x + 6, y: b.y + b.height * 0.5 }
          : { x: b.x + b.width * 0.5, y: b.y + 6 };
        const p2 = horizontal
          ? { x: b.x + b.width - 6, y: b.y + b.height * 0.5 }
          : { x: b.x + b.width * 0.5, y: b.y + b.height - 6 };

        ctx.save();

        if (b.state === 'open' && b.intensity < 0.08) {
          // Faint guide trace showing open barrier corridor
          ctx.strokeStyle = meta.color;
          ctx.globalAlpha = 0.2;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 8]);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // Active or transitioning warning energy beam
          const flicker = b.state === 'warning'
            ? 0.45 + 0.45 * Math.sin(env.elapsed * 26)
            : 1;
          const alpha = Math.min(1, Math.max(0.18, b.intensity) * flicker + b.hitFlash * 0.35);

          ctx.globalAlpha = alpha;
          ctx.fillStyle = meta.glow;
          ctx.shadowColor = meta.color;
          ctx.shadowBlur = b.state === 'active' ? 18 + b.hitFlash * 14 : 10;
          this._roundRectPath(ctx, b.x, b.y, b.width, b.height, 8);
          ctx.fill();

          // Bright inner animated plasma/energy core
          ctx.strokeStyle = b.hitFlash > 0.2 ? '#ffffff' : meta.core;
          ctx.lineWidth = b.state === 'active' ? 3 : 1.6;
          if (b.state === 'warning') {
            ctx.setLineDash([8, 6]);
          }
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.setLineDash([]);

          // Traveling energy pulse along active barrier
          if (b.state === 'active') {
            const waveT = (env.elapsed * 1.4 + b.phaseOffset) % 1;
            const wx = p1.x + (p2.x - p1.x) * waveT;
            const wy = p1.y + (p2.y - p1.y) * waveT;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(wx, wy, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Emitter pylons at both ends with cycle timer ring
        ctx.globalAlpha = 1;
        ctx.shadowColor = meta.color;
        ctx.shadowBlur = b.state === 'active' ? 12 : 4;
        for (const pt of [p1, p2]) {
          ctx.fillStyle = '#0d1522';
          ctx.strokeStyle = meta.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = b.state === 'active' ? meta.core : meta.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    _drawDualGateSyncLink(ctx, env, gates) {
      const list = gates.gatesList || [];
      if (list.length < 2) return;

      // Sort sequentially when sequenceOrder is present
      const ordered = [...list].sort((a, b) => (a.sequenceOrder || 0) - (b.sequenceOrder || 0));

      ctx.save();
      for (let i = 0; i < ordered.length - 1; i++) {
        const g1 = ordered[i];
        const g2 = ordered[i + 1];
        const active = g1.breached || gates.syncActive;
        const pulse = 0.65 + 0.35 * Math.sin(env.elapsed * 8);

        ctx.strokeStyle = active
          ? `rgba(74, 222, 128, ${(0.58 * pulse).toFixed(2)})`
          : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = active ? 3.5 : 1.8;
        ctx.shadowColor = active ? '#4ade80' : 'transparent';
        ctx.shadowBlur = active ? 14 : 0;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(g1.x, g1.y);
        ctx.quadraticCurveTo((g1.x + g2.x) * 0.5, Math.min(g1.y, g2.y) - 34, g2.x, g2.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (gates.syncActive) {
        ctx.shadowBlur = 0;
        ctx.font = '800 12px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = gates.syncTimer <= 4 ? '#fda4af' : '#86efac';
        const midX = ordered.length === 2 ? (ordered[0].x + ordered[1].x) * 0.5 : 480;
        ctx.fillText(`SYNC WINDOW: ${gates.syncTimer.toFixed(1)}s`, midX, ordered[0].y - 38);
      }
      ctx.restore();
    }

    _drawGates(ctx, env, gates) {
      const list = gates.gatesList || [gates.gate];
      for (const g of list) {
        this._drawGate(ctx, env, g);
      }
    }

    _drawGate(ctx, env, gate) {
      const left = gate.x - gate.width * 0.5;
      const top = gate.y - gate.height * 0.5;
      const isOpen = gate.open;
      const isBreached = gate.breached;
      const isRedLock = gate.phaseState === 'red' && !isOpen;
      const isAmberWarn = gate.phaseState === 'amber' && !isOpen;
      const accent = isBreached
        ? '#3bf4d5'
        : (isOpen
          ? this.config.COLORS.GATE_OPEN
          : (isRedLock ? '#f43f5e' : this.config.COLORS.GATE_LOCKED));

      ctx.save();
      const portalGrad = ctx.createRadialGradient(
        gate.x, gate.y, 4,
        gate.x, gate.y, gate.width * 0.65
      );
      portalGrad.addColorStop(
        0,
        isBreached
          ? 'rgba(59, 244, 213, 0.65)'
          : (isOpen
            ? 'rgba(74, 222, 128, 0.55)'
            : (isRedLock ? 'rgba(244, 63, 94, 0.22)' : 'rgba(245, 158, 11, 0.20)'))
      );
      portalGrad.addColorStop(1, 'rgba(8, 15, 25, 0.85)');

      const warnPulse = isAmberWarn ? (0.6 + 0.4 * Math.sin(env.elapsed * 12)) : 1;
      ctx.fillStyle = portalGrad;
      ctx.strokeStyle = gate.lockedFlash > 0 ? this.config.COLORS.SPORE_HAZARD : accent;
      ctx.lineWidth = 3;
      ctx.shadowColor = gate.lockedFlash > 0 ? this.config.COLORS.SPORE_HAZARD : accent;
      ctx.shadowBlur = isOpen ? 22 : (12 + gate.lockedFlash * 16) * warnPulse;

      this._roundRectPath(ctx, left, top, gate.width, gate.height, 14);
      ctx.fill();
      ctx.stroke();

      const gap = gate.openProgress * (gate.width * 0.44);
      const halfSpan = gate.width * 0.44 - gap;
      if (halfSpan > 3) {
        ctx.fillStyle = (gate.lockedFlash > 0 || isRedLock)
          ? 'rgba(244, 63, 94, 0.82)'
          : `rgba(245, 158, 11, ${(0.72 * warnPulse).toFixed(2)})`;
        ctx.fillRect(left + 6, top + 10, halfSpan, gate.height - 20);
        ctx.fillRect(left + gate.width - 6 - halfSpan, top + 10, halfSpan, gate.height - 20);
      }

      ctx.shadowBlur = 0;
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      const prefix = gate.sequenceOrder ? `[${gate.sequenceOrder}] ` : '';
      const title = `${prefix}${gate.label || 'GATE'}`;
      if (isBreached) {
        ctx.fillStyle = '#a7fff0';
        ctx.fillText(`${title} · SYNCED`, gate.x, top - 8);
      } else if (isOpen) {
        ctx.fillStyle = '#dcfce7';
        ctx.fillText(`${title} · OPEN`, gate.x, top - 8);
      } else if (gate.prereqMet === false) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`${title} · SEQ LOCK`, gate.x, top - 8);
      } else if (isRedLock) {
        ctx.fillStyle = '#fda4af';
        ctx.fillText(`${title} · RED LOCKED`, gate.x, top - 8);
      } else if (isAmberWarn) {
        ctx.fillStyle = '#fde68a';
        ctx.fillText(`${title} · AMBER WARN`, gate.x, top - 8);
      } else {
        ctx.fillStyle = '#fde68a';
        ctx.fillText(`${title} · LOCKED`, gate.x, top - 8);
      }

      if (isOpen && !isBreached) {
        const barW = gate.width - 14;
        const barX = left + 7;
        const barY = top + gate.height + 7;
        ctx.fillStyle = 'rgba(10, 22, 34, 0.85)';
        ctx.fillRect(barX, barY, barW, 5);
        ctx.fillStyle = gate.stability > 0.35 ? '#4ade80' : '#fbbf24';
        ctx.fillRect(barX, barY, barW * gate.stability, 5);
      }
      ctx.restore();
    }

    _drawCollapsingPaths(ctx, env, pathwaySystem) {
      const paths = pathwaySystem?.collapsingPaths;
      if (!paths || paths.length === 0) return;

      ctx.save();
      for (const p of paths) {
        const px = p.x + (p.shakeOffset || 0);
        this._roundRectPath(ctx, px, p.y, p.width, p.height, 8);

        if (p.state === 'intact') {
          ctx.fillStyle = 'rgba(20, 62, 58, 0.72)';
          ctx.strokeStyle = 'rgba(59, 244, 213, 0.6)';
          ctx.shadowColor = '#3bf4d5';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(167, 255, 240, 0.35)';
          ctx.lineWidth = 1.4;
          for (let rx = px + 14; rx < px + p.width - 8; rx += 16) {
            ctx.beginPath();
            ctx.moveTo(rx, p.y + 4);
            ctx.lineTo(rx, p.y + p.height - 4);
            ctx.stroke();
          }
        } else if (p.state === 'cracking') {
          ctx.fillStyle = 'rgba(120, 53, 15, 0.8)';
          ctx.strokeStyle = '#fbbf24';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.font = '700 9px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fde68a';
          ctx.fillText(`CRUMBLING ${p.timer.toFixed(1)}s`, px + p.width * 0.5, p.y - 5);
        } else {
          ctx.fillStyle = 'rgba(69, 10, 26, 0.65)';
          ctx.strokeStyle = p.hitFlash > 0 ? '#ffffff' : 'rgba(244, 63, 94, 0.72)';
          ctx.setLineDash([5, 4]);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = '700 9px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fda4af';
          ctx.fillText(`COLLAPSED ${p.timer.toFixed(1)}s`, px + p.width * 0.5, p.y - 5);
        }
      }
      ctx.restore();
    }

    _drawBlockedRoutes(ctx, env, pathwaySystem) {
      const routes = pathwaySystem?.blockedRoutes;
      if (!routes || routes.length === 0) return;

      ctx.save();
      for (const r of routes) {
        if (r.state === 'open' && r.growth < 0.08) {
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 6]);
          this._roundRectPath(ctx, r.x, r.y, r.width, r.height, 8);
          ctx.stroke();
          ctx.setLineDash([]);
          continue;
        }

        const span = r.width * Math.max(0.2, r.growth);
        const startX = r.x + (r.width - span) * 0.5;
        this._roundRectPath(ctx, startX, r.y, span, r.height, 8);

        if (r.state === 'warning') {
          const pulse = 0.5 + 0.5 * Math.sin(env.elapsed * 18);
          ctx.fillStyle = `rgba(217, 119, 6, ${(0.25 + 0.3 * pulse).toFixed(2)})`;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.8;
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = r.hitFlash > 0 ? 'rgba(244, 63, 94, 0.7)' : 'rgba(88, 28, 135, 0.85)';
          ctx.strokeStyle = '#e879f9';
          ctx.shadowColor = '#c084fc';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2.2;
          ctx.fill();
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.font = '700 9px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#f5d0fe';
          ctx.fillText('ROUTE BLOCKED', r.x + r.width * 0.5, r.y - 5);
        }
      }
      ctx.restore();
    }

    _drawDeadEndZones(ctx, env, sporeSystem) {
      const zones = sporeSystem?.deadEndZones;
      if (!zones || zones.length === 0) return;

      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(env.elapsed * 3.5);
      for (const z of zones) {
        this._roundRectPath(ctx, z.x, z.y, z.width, z.height, 12);
        ctx.fillStyle = `rgba(127, 29, 29, ${(0.14 + 0.08 * pulse).toFixed(2)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(244, 63, 94, ${(0.35 + 0.25 * pulse).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(253, 164, 175, 0.78)';
        ctx.fillText(z.label || 'DANGER · DEAD END', z.x + z.width * 0.5, z.y + 16);
      }
      ctx.restore();
    }

    _drawDeadEnds(ctx, env, sporeSource) {
      const deadEnds = sporeSource?.hazards || sporeSource || [];
      ctx.save();
      for (const spore of deadEnds) {
        const pulse = 1 + 0.1 * Math.sin(spore.pulse);
        const r = spore.radius * pulse;
        const warn = spore.warningLevel || 0;

        // Telegraph warning flare wave
        if (spore.flareWave !== undefined) {
          const fwR = spore.radius + spore.flareWave * (spore.lethal ? 26 : 16);
          ctx.strokeStyle = `rgba(244, 63, 94, ${((1 - spore.flareWave) * 0.42).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(spore.x, spore.y, fwR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Proximity warning radar ring
        if (warn > 0.05) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${(0.35 + warn * 0.65).toFixed(2)})`;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(spore.x, spore.y, spore.radius + 18 + Math.sin(env.elapsed * 14) * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Hazard aura
        ctx.fillStyle = spore.hitFlash > 0
          ? 'rgba(244, 63, 94, 0.48)'
          : (spore.lethal ? 'rgba(190, 18, 60, 0.34)' : 'rgba(159, 18, 57, 0.25)');
        ctx.beginPath();
        ctx.arc(spore.x, spore.y, r * 1.4, 0, Math.PI * 2);
        ctx.fill();

        // Spore sac body
        ctx.shadowColor = this.config.COLORS.SPORE_HAZARD;
        ctx.shadowBlur = (spore.lethal ? 20 : 14) + spore.hitFlash * 12;
        ctx.fillStyle = spore.lethal ? '#4c0519' : '#3b0a1a';
        ctx.strokeStyle = spore.moving ? '#fb923c' : this.config.COLORS.SPORE_HAZARD;
        ctx.lineWidth = spore.lethal ? 3 : 2.4;
        ctx.beginPath();
        ctx.arc(spore.x, spore.y, spore.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Orbiting toxic nodes around rim
        ctx.shadowBlur = 0;
        ctx.fillStyle = spore.moving ? '#fdba74' : '#fb7185';
        const nodeCount = spore.lethal ? 8 : 6;
        for (let k = 0; k < nodeCount; k++) {
          const ang = spore.pulse * 0.4 + (k * Math.PI * 2) / nodeCount;
          ctx.beginPath();
          ctx.arc(
            spore.x + Math.cos(ang) * (spore.radius * 0.65),
            spore.y + Math.sin(ang) * (spore.radius * 0.65),
            spore.lethal ? 3.5 : 3.0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        ctx.font = '700 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = warn > 0.2 ? '#fde047' : '#fda4af';
        const label = warn > 0.25
          ? 'DANGER!'
          : (spore.lethal ? 'LETHAL DEAD-END' : (spore.moving ? 'MOVING SPORE' : 'SPORE DEAD-END'));
        ctx.fillText(label, spore.x, spore.y + spore.radius + 14);
      }
      ctx.restore();

      if (sporeSource?.guardian) {
        this._drawGuardian(ctx, env, sporeSource.guardian);
      }
    }

    _drawGuardian(ctx, env, g) {
      const banishAlpha = g.banished ? Math.max(0, 1 - g.banishProgress) : 1;
      if (banishAlpha <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = banishAlpha;
      const stage = g.stage || 1;
      const stageColors = ['#fb7185', '#f59e0b', '#fbbf24'];
      const coreColor = stageColors[Math.min(stageColors.length - 1, stage - 1)];
      const pulse = 1 + 0.09 * Math.sin(g.pulse);
      const r = g.radius * pulse;
      const warn = g.warningLevel || 0;

      // Expanding boss dread-wave ring
      if (!g.banished) {
        const fwR = g.radius + (g.flareWave || 0) * (24 + stage * 8);
        ctx.strokeStyle = `rgba(251, 191, 36, ${((1 - (g.flareWave || 0)) * 0.45).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(g.x, g.y, fwR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Proximity danger radar
      if (warn > 0.06 && !g.banished) {
        ctx.strokeStyle = `rgba(251, 113, 133, ${(0.45 + warn * 0.55).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius + 20 + Math.sin(env.elapsed * 16) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Outer boss aura
      ctx.fillStyle = g.hitFlash > 0
        ? 'rgba(254, 205, 211, 0.48)'
        : (stage >= 3 ? 'rgba(244, 63, 94, 0.34)' : 'rgba(139, 92, 246, 0.28)');
      ctx.beginPath();
      ctx.arc(g.x, g.y, r * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting armored fungal tendrils (6 + 2*stage)
      const count = 6 + stage * 2;
      for (let k = 0; k < count; k++) {
        const ang = g.pulse * 0.45 + (k * Math.PI * 2) / count;
        const ox = g.x + Math.cos(ang) * (r + 5);
        const oy = g.y + Math.sin(ang) * (r + 5);
        ctx.fillStyle = k % 2 === 0 ? coreColor : '#c084fc';
        ctx.beginPath();
        ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Guardian body & crown trim
      ctx.shadowColor = coreColor;
      ctx.shadowBlur = 18 + stage * 4;
      ctx.fillStyle = '#2e1042';
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing ancient eyes & rune core
      ctx.shadowBlur = 8;
      ctx.fillStyle = g.banished ? '#4ade80' : '#fef08a';
      ctx.beginPath();
      ctx.arc(g.x - 8, g.y - 3, 3.6, 0, Math.PI * 2);
      ctx.arc(g.x + 8, g.y - 3, 3.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(g.x, g.y + 5, 7, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      // Label above guardian
      ctx.shadowBlur = 0;
      ctx.font = '800 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = warn > 0.25 ? '#fef08a' : '#fde68a';
      ctx.fillText(
        g.banished ? 'PURIFIED!' : `STAGE ${stage}/3 · ${g.label}`,
        g.x,
        g.y - g.radius - 10
      );
      ctx.restore();
    }

    _drawSiphons(ctx, env, water) {
      ctx.save();
      for (let i = 0; i < env.siphons.length; i++) {
        const s = env.siphons[i];
        const isSelected = water.selectedIndex === i;
        const isNear = water.nearIndex === i;
        const glow = 0.8 + 0.2 * Math.sin(env.elapsed * 3.2 + s.x);

        // Selection / proximity halo
        if (isSelected || isNear) {
          ctx.strokeStyle = isNear ? this.config.COLORS.HYPHA_GLOW : 'rgba(107, 229, 255, 0.55)';
          ctx.lineWidth = isNear ? 2.5 : 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius + 13, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Flow arc gauge around siphon
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius + 7, Math.PI * 0.8, Math.PI * 2.2);
        ctx.stroke();

        if (s.flowRate > 0) {
          ctx.strokeStyle = s.active ? this.config.COLORS.WATER_TOP : '#64748b';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius + 7, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * s.flowRate));
          ctx.stroke();
        }

        // Funnel cup
        ctx.shadowColor = s.active ? this.config.COLORS.WATER_TOP : '#475569';
        ctx.shadowBlur = s.active ? 16 * glow : 4;
        ctx.fillStyle = 'rgba(14, 34, 52, 0.94)';
        ctx.strokeStyle = s.active ? this.config.COLORS.WATER_TOP : '#64748b';
        ctx.lineWidth = 2.4;

        ctx.beginPath();
        ctx.moveTo(s.x - s.radius, s.y - 12);
        ctx.quadraticCurveTo(s.x, s.y + 18, s.x + s.radius, s.y - 12);
        ctx.quadraticCurveTo(s.x, s.y - 4, s.x - s.radius, s.y - 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = s.active ? 'rgba(107, 229, 255, 0.24)' : 'rgba(100, 116, 139, 0.16)';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y - 12, s.radius, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Flow % label
        ctx.shadowBlur = 0;
        ctx.font = '700 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = s.active ? '#e0f7ff' : '#94a3b8';
        const pct = Math.round(s.flowRate * 100);
        ctx.fillText(`${s.label}: ${s.active ? pct + '%' : 'OFF'}`, s.x, s.y - 28);

        // Clickable - and + valve buttons below siphon
        const ctrl = water.getSiphonControls(s, i);
        this._drawValveButton(ctx, ctrl.minus, '−', water.hoveredControl?.index === i && water.hoveredControl?.action === 'minus');
        this._drawValveButton(ctx, ctrl.plus, '+', water.hoveredControl?.index === i && water.hoveredControl?.action === 'plus');
      }
      ctx.restore();
    }

    _drawValveButton(ctx, btn, symbol, hovered) {
      ctx.save();
      ctx.fillStyle = hovered ? 'rgba(59, 244, 213, 0.35)' : 'rgba(10, 22, 36, 0.9)';
      ctx.strokeStyle = hovered ? this.config.COLORS.HYPHA_GLOW : 'rgba(107, 229, 255, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(btn.x, btn.y, btn.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f0fdfa';
      ctx.font = '700 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, btn.x, btn.y + 0.5);
      ctx.restore();
    }

    _drawDripsAndSplashes(ctx, env) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = this.config.COLORS.WATER_TOP;

      for (const d of env.drips) {
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - d.r * 2.1);
        ctx.quadraticCurveTo(d.x + d.r, d.y, d.x, d.y + d.r);
        ctx.quadraticCurveTo(d.x - d.r, d.y, d.x, d.y - d.r * 2.1);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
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

        this._roundRectPath(ctx, left, top, v.width, v.height, radius);
        ctx.fillStyle = this.config.COLORS.VESSEL_GLASS;
        ctx.fill();

        // Clipped smooth animated water interior
        ctx.save();
        ctx.clip();
        const waterHeight = v.height * v.displayFill;
        const waterTopY = top + v.height - waterHeight;
        const waveAmp = 1.6 + Math.min(3.5, v.inflow * 26);
        const wave = Math.sin(env.elapsed * 3.4 + v.x * 0.05) * waveAmp;

        const wGrad = ctx.createLinearGradient(0, waterTopY, 0, top + v.height);
        wGrad.addColorStop(0, v.matched ? '#5eead4' : this.config.COLORS.WATER_TOP);
        wGrad.addColorStop(1, this.config.COLORS.WATER_DEEP);
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.moveTo(left, top + v.height);
        ctx.lineTo(left, waterTopY);
        ctx.quadraticCurveTo(v.x, waterTopY + wave, left + v.width, waterTopY);
        ctx.lineTo(left + v.width, top + v.height);
        ctx.closePath();
        ctx.fill();

        // Rising bubbles inside vessel
        ctx.fillStyle = 'rgba(224, 249, 255, 0.72)';
        for (const b of v.bubbles) {
          ctx.beginPath();
          ctx.arc(b.x, top + v.height - b.yOffset, b.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Meniscus highlight
        ctx.strokeStyle = 'rgba(224, 252, 255, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(left, waterTopY);
        ctx.quadraticCurveTo(v.x, waterTopY + wave, left + v.width, waterTopY);
        ctx.stroke();
        ctx.restore();

        // Vessel outer rim (golden bronze-cyan trim for ancient clepsydra vessels)
        const isClepsydra = v.style === 'clepsydra';
        ctx.strokeStyle = v.matched
          ? this.config.COLORS.MATCHED_GLOW
          : (isClepsydra ? '#fbbf24' : this.config.COLORS.VESSEL_RIM);
        ctx.lineWidth = v.matched ? 2.8 : (isClepsydra ? 2.6 : 2.2);
        ctx.shadowColor = v.matched
          ? this.config.COLORS.MATCHED_GLOW
          : (isClepsydra ? '#ffbe4d' : this.config.COLORS.WATER_TOP);
        ctx.shadowBlur = v.matched ? 18 : 10;
        ctx.stroke();

        if (isClepsydra) {
          // Ancient ornamental golden collar bands top & bottom
          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(255, 215, 130, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(left - 4, top + 6);
          ctx.lineTo(left + v.width + 4, top + 6);
          ctx.moveTo(left - 4, top + v.height - 6);
          ctx.lineTo(left + v.width + 4, top + v.height - 6);
          ctx.stroke();
        }

        // Tolerance band & dashed target line
        const tol = env.levelDef?.targetTolerance || this.config.WATER.TARGET_TOLERANCE;
        const bandTop = top + v.height * (1 - Math.min(1, v.target + tol));
        const bandBot = top + v.height * (1 - Math.max(0, v.target - tol));
        ctx.shadowBlur = 0;
        ctx.fillStyle = v.matched ? 'rgba(74, 222, 128, 0.18)' : 'rgba(255, 190, 77, 0.12)';
        ctx.fillRect(left + 2, bandTop, v.width - 4, bandBot - bandTop);

        const targetY = top + v.height * (1 - v.target);
        ctx.strokeStyle = v.matched ? this.config.COLORS.MATCHED_GLOW : this.config.COLORS.TARGET_MARKER;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(left - 6, targetY);
        ctx.lineTo(left + v.width + 6, targetY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Measurement ticks
        ctx.strokeStyle = 'rgba(200, 240, 255, 0.3)';
        ctx.lineWidth = 1;
        for (let tick = 0.25; tick <= 0.75; tick += 0.25) {
          const ty = top + v.height * (1 - tick);
          ctx.beginPath();
          ctx.moveTo(left + 4, ty);
          ctx.lineTo(left + 12, ty);
          ctx.stroke();
        }

        // Current vs Target Water-Level Readout + flow trend above/below vessel
        const curPct = Math.round(v.fill * 100);
        const tgtPct = Math.round(v.target * 100);
        const trendIcon = v.trend === 'up' ? ' ▲' : (v.trend === 'down' ? ' ▼' : ' ●');
        ctx.textAlign = 'center';
        ctx.font = '700 11px "Segoe UI", sans-serif';
        ctx.fillStyle = v.matched ? '#86efac' : '#e0f2fe';
        ctx.fillText(`${v.label}: ${curPct}% / ${tgtPct}%${trendIcon}`, v.x, top - 10);

        // Render capacity badge inside varied-capacity vessels
        const cap = v.capacity !== undefined ? v.capacity : 1;
        if (isClepsydra || cap !== 1) {
          ctx.font = '700 9px "Segoe UI", sans-serif';
          ctx.fillStyle = 'rgba(8, 18, 32, 0.72)';
          this._roundRectPath(ctx, v.x - 16, top + 10, 32, 13, 5);
          ctx.fill();
          ctx.fillStyle = '#fde68a';
          ctx.fillText(`${Math.round(cap * 100)}L`, v.x, top + 19.5);
        }

        if (v.matched) {
          ctx.fillStyle = '#4ade80';
          ctx.fillText('MATCHED', v.x, top + v.height + 16);
        } else {
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(`TARGET ${tgtPct}%`, v.x, top + v.height + 16);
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

        ctx.strokeStyle = 'rgba(162, 198, 210, 0.55)';
        ctx.lineWidth = Math.max(3, m.capR * 0.26);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(m.capR * 0.16, -m.h * 0.5, 0, -m.h);
        ctx.stroke();

        ctx.fillStyle = m.color;
        ctx.globalAlpha = 0.28 * pulse;
        ctx.beginPath();
        ctx.ellipse(0, -m.h + 2, m.capR * 0.85, m.capR * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.72 * pulse;
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 20;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(0, -m.h, m.capR, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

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
      ctx.shadowBlur = 0;
      for (const p of env.particles) {
        const alpha = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha * 0.26;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawCavernBorder(ctx, pressureMultiplier = 1) {
      const { width: w, height: h } = this;
      const surging = pressureMultiplier > 1.02;
      ctx.save();
      ctx.strokeStyle = surging ? 'rgba(255, 190, 77, 0.48)' : 'rgba(59, 244, 213, 0.26)';
      ctx.lineWidth = surging ? 4 : 3;
      ctx.shadowColor = surging ? '#ffbe4d' : '#3bf4d5';
      ctx.shadowBlur = surging ? 18 : 12;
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

    _drawPlayer(ctx, player, invulnTimer, completionAnim) {
      if (invulnTimer > 0 && Math.floor(invulnTimer * 12) % 2 === 0) {
        ctx.save();
        ctx.globalAlpha = 0.42;
      } else {
        ctx.save();
      }

      for (let i = 0; i < player.trail.length; i++) {
        const node = player.trail[i];
        const ratio = (i + 1) / player.trail.length;
        ctx.fillStyle = `rgba(59, 244, 213, ${(node.life * 0.28 * ratio).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, player.radius * 0.72 * ratio, 0, Math.PI * 2);
        ctx.fill();
      }

      const shrink = completionAnim && completionAnim.active
        ? Math.max(0.15, 1 - completionAnim.progress * 0.85)
        : 1;

      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);
      ctx.scale(shrink, shrink);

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

    _drawColorPhaseIndicator(ctx, env, gates) {
      const cp = gates.colorPhase;
      if (!cp || !cp.enabled) return;

      const cx = this.width * 0.5;
      const cy = 62;
      const phases = [
        { id: 'red', color: '#f43f5e', label: 'RED' },
        { id: 'amber', color: '#f59e0b', label: 'AMBER' },
        { id: 'cyan', color: '#3bf4d5', label: 'CYAN' }
      ];

      ctx.save();
      this._roundRectPath(ctx, cx - 96, cy - 17, 192, 34, 17);
      ctx.fillStyle = 'rgba(8, 12, 22, 0.84)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < phases.length; i++) {
        const p = phases[i];
        const px = cx - 54 + i * 54;
        const isActive = cp.current === p.id;
        const pulse = isActive ? (1 + 0.12 * Math.sin(env.elapsed * 8)) : 1;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = isActive ? 1 : 0.25;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = isActive ? 14 : 0;
        ctx.beginPath();
        ctx.arc(px, cy, (isActive ? 8 : 6) * pulse, 0, Math.PI * 2);
        ctx.fill();

        if (isActive && cp.duration > 0) {
          const frac = Math.max(0, cp.timer / cp.duration);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, cy, 11.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      const activeMeta = phases.find((p) => p.id === cp.current) || phases[0];
      ctx.fillStyle = activeMeta.color;
      const statusText = cp.current === 'red'
        ? 'LOCKED'
        : (cp.current === 'amber' ? 'WARNING' : 'ACCESSIBLE');
      ctx.fillText(`${activeMeta.label} PHASE · ${statusText} (${cp.timer.toFixed(1)}s)`, cx, cy + 28);
      ctx.restore();
    }

    _drawTutorialTarget(ctx, tutorialPrompt, elapsed) {
      if (!tutorialPrompt || !tutorialPrompt.target) return;
      const t = tutorialPrompt.target;
      const pulse = 1 + 0.12 * Math.sin(elapsed * 4.5);

      ctx.save();
      ctx.strokeStyle = 'rgba(59, 244, 213, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a7fff0';
      ctx.fillText(t.label, t.x, t.y - t.r * pulse - 6);
      ctx.restore();
    }

    _drawCompletionFX(ctx, anim) {
      if (!anim || !anim.active) return;

      ctx.save();
      // Final Championship victory resonance beams from vessels + guardian purification wave
      if (anim.isFinal) {
        const beamAlpha = Math.max(0, Math.sin(anim.progress * Math.PI) * 0.72);
        ctx.strokeStyle = `rgba(255, 190, 77, ${beamAlpha.toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 14;
        for (const vp of (anim.vesselPositions || [])) {
          ctx.beginPath();
          ctx.moveTo(vp.x, vp.y);
          ctx.lineTo(anim.x, anim.y);
          ctx.stroke();
        }
        if (anim.guardianPos) {
          ctx.strokeStyle = `rgba(192, 132, 252, ${((1 - anim.progress) * 0.75).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(anim.guardianPos.x, anim.guardianPos.y, 18 + anim.progress * 110, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Expanding bioluminescent portal shockwaves
      for (let i = 0; i < anim.rings.length; i++) {
        const ring = anim.rings[i];
        const isGold = anim.isFinal && i % 2 === 1;
        ctx.strokeStyle = isGold
          ? `rgba(255, 190, 77, ${ring.alpha.toFixed(2)})`
          : `rgba(74, 222, 128, ${ring.alpha.toFixed(2)})`;
        ctx.lineWidth = anim.isFinal ? 3.5 : 3;
        ctx.shadowColor = isGold ? '#ffbe4d' : '#4ade80';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(anim.x, anim.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Celebratory spore burst particles
      for (const sp of anim.sparks) {
        ctx.globalAlpha = Math.max(0, sp.life);
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (anim.isFinal && anim.progress > 0.18) {
        const bannerAlpha = Math.min(1, (anim.progress - 0.18) / 0.25);
        ctx.globalAlpha = bannerAlpha;
        this._roundRectPath(ctx, this.width * 0.5 - 235, 210, 470, 68, 16);
        ctx.fillStyle = 'rgba(10, 14, 26, 0.88)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.2;
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.textAlign = 'center';
        ctx.font = '800 18px "Segoe UI", sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.fillText('ANCIENT CLEPSYDRA AWAKENED!', this.width * 0.5, 240);
        ctx.font = '600 12px "Segoe UI", sans-serif';
        ctx.fillStyle = '#86efac';
        ctx.fillText('Guardian Vanquished · Final Championship Unlocked', this.width * 0.5, 262);
      }
      ctx.restore();
    }

    _drawCinematicIntro(ctx, env, introAnim) {
      if (!introAnim || !introAnim.active) return;

      const p = introAnim.progress;
      const fade = p < 0.2 ? p / 0.2 : (p > 0.78 ? (1 - p) / 0.22 : 1);

      ctx.save();
      // Expanding golden entrance sanctum rings
      for (const ring of introAnim.rings) {
        ctx.strokeStyle = `rgba(255, 190, 77, ${(ring.alpha * 0.75).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(introAnim.x, introAnim.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Translucent cinematic title banner
      ctx.globalAlpha = Math.max(0, Math.min(1, fade));
      const bw = 460;
      const bh = 74;
      const bx = this.width * 0.5 - bw * 0.5;
      const by = 228;
      this._roundRectPath(ctx, bx, by, bw, bh, 16);
      ctx.fillStyle = 'rgba(8, 10, 20, 0.86)';
      ctx.strokeStyle = 'rgba(255, 190, 77, 0.68)';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '800 18px "Segoe UI", sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(introAnim.title || 'THE ANCIENT CLEPSYDRA', this.width * 0.5, by + 30);

      ctx.font = '600 12px "Segoe UI", sans-serif';
      ctx.fillStyle = '#a7fff0';
      ctx.fillText(introAnim.subtitle || 'Final Championship — Awaken the Sacred Vessels', this.width * 0.5, by + 54);
      ctx.restore();
    }

    _drawPopups(ctx, popups) {
      ctx.save();
      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      for (const p of popups) {
        const alpha = Math.min(1, p.life);
        ctx.globalAlpha = alpha;
        if (p.tone === 'danger') ctx.fillStyle = '#fda4af';
        else if (p.tone === 'warn') ctx.fillStyle = '#fde68a';
        else if (p.tone === 'success') ctx.fillStyle = '#86efac';
        else ctx.fillStyle = '#bae6fd';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 6;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }

    _drawScreenFlash(ctx, flash) {
      if (!flash || flash.alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = flash.alpha;
      ctx.strokeStyle = flash.color;
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9, this.width - 18, this.height - 18);
      ctx.restore();
    }
  }

  ns.Renderer = Renderer;
})(window.HyphaeRush);
