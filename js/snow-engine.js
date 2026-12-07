/**
 * R-KOM Web-Weihnacht — Real-Time Snow Physics & Accumulation Engine
 * Starlink-inspired winter snowfall with pixel-accurate snow accumulation
 * directly on individual letter contours ([data-snow-text]) and
 * image/card top surfaces ([data-snow-surface]).
 */

(function () {
  'use strict';

  const PRESETS = {
    gentle: { fgCount: 150, bgCount: 55, windAmp: 0.42, speedMul: 0.82, depositMul: 0.85 },
    festive: { fgCount: 270, bgCount: 85, windAmp: 0.65, speedMul: 1.0, depositMul: 1.15 },
    blizzard: { fgCount: 460, bgCount: 120, windAmp: 1.45, speedMul: 1.45, depositMul: 1.65 }
  };

  class SnowAccumulationEngine {
    constructor() {
      this.bgCanvas = document.getElementById('snow-bg-canvas');
      this.fgCanvas = document.getElementById('snow-fg-canvas');
      if (!this.bgCanvas || !this.fgCanvas) return;

      this.bgCtx = this.bgCanvas.getContext('2d');
      this.fgCtx = this.fgCanvas.getContext('2d');

      // Offscreen canvas for exact glyph contour extraction
      this.glyphCanvas = document.createElement('canvas');
      this.glyphCtx = this.glyphCanvas.getContext('2d', { willReadFrequently: true });
      this.glyphCache = new Map();

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.scrollY = window.scrollY;
      this.scrollX = window.scrollX;

      this.mode = 'festive';
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.time = 0;
      this.lastFrame = performance.now();

      // Pointer wind & brush state
      this.mouse = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

      // Particle pools
      this.bgFlakes = [];
      this.fgFlakes = [];
      this.puffParticles = [];
      this.sparkles = [];

      // Catcher geometry
      this.textCatchers = [];
      this.surfaceCatchers = [];

      this.init();
    }

    init() {
      this.resizeCanvases();
      this.populateFlakes();
      this.bindEvents();

      // Build catchers once web fonts are ready for pixel-accurate glyph contours
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          this.rebuildCatchers(true);
        });
      } else {
        setTimeout(() => this.rebuildCatchers(true), 250);
      }

      // Secondary safety rebuild after images settle
      window.addEventListener('load', () => {
        setTimeout(() => this.rebuildCatchers(false), 180);
      });

      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    resizeCanvases() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      [this.bgCanvas, this.fgCanvas].forEach((c) => {
        c.width = Math.floor(this.width * this.dpr);
        c.height = Math.floor(this.height * this.dpr);
        c.style.width = `${this.width}px`;
        c.style.height = `${this.height}px`;
      });

      this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.fgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    populateFlakes() {
      const cfg = PRESETS[this.mode];
      const isMobile = this.width < 640;
      const scaleFactor = isMobile
        ? 0.42
        : Math.min(1.25, Math.max(0.58, this.width / 1440));
      const targetBg = this.reducedMotion ? 20 : Math.round(cfg.bgCount * scaleFactor);
      const targetFg = this.reducedMotion ? 36 : Math.round(cfg.fgCount * scaleFactor);

      while (this.bgFlakes.length < targetBg) {
        this.bgFlakes.push(this.createBgFlake(true));
      }
      if (this.bgFlakes.length > targetBg) {
        this.bgFlakes.length = targetBg;
      }

      while (this.fgFlakes.length < targetFg) {
        this.fgFlakes.push(this.createFgFlake(true));
      }
      if (this.fgFlakes.length > targetFg) {
        this.fgFlakes.length = targetFg;
      }
    }

    createBgFlake(randomY) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : -12 - Math.random() * 40,
        r: 2.2 + Math.random() * 4.5,
        vy: 0.28 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.08 + Math.random() * 0.18,
        tint: Math.random() > 0.72 ? '#bae6fd' : '#ffffff'
      };
    }

    createFgFlake(randomY) {
      const sizeRoll = Math.random();
      const r = sizeRoll < 0.65 ? 1.1 + Math.random() * 1.4 : 2.3 + Math.random() * 1.9;
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : -8 - Math.random() * 80,
        r,
        vy: 0.85 + r * 0.48 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.4 + Math.random() * 0.9,
        alpha: 0.55 + Math.random() * 0.42,
        mass: 0.65 + r * 0.42,
        crystal: r > 2.8 && Math.random() > 0.45
      };
    }

    /**
     * Extract exact top pixel contour of a single character glyph.
     * Returns an array of { dx, dyFromBaseline } sampled every `step` px.
     */
    getGlyphTopContour(char, fontSpec, fontSize, step = 2) {
      const key = `${char}|${fontSpec}|${step}`;
      if (this.glyphCache.has(key)) return this.glyphCache.get(key);

      const ctx = this.glyphCtx;
      ctx.font = fontSpec;
      const metrics = ctx.measureText(char);

      const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.84;
      const descent = metrics.fontBoundingBoxDescent || fontSize * 0.24;
      const glyphW = Math.max(4, Math.ceil(metrics.width));
      const pad = Math.ceil(fontSize * 0.35);

      const cw = glyphW + pad * 2;
      const ch = Math.ceil(ascent + descent + pad * 2);

      if (this.glyphCanvas.width < cw) this.glyphCanvas.width = cw;
      if (this.glyphCanvas.height < ch) this.glyphCanvas.height = ch;

      ctx.clearRect(0, 0, cw, ch);
      ctx.font = fontSpec;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';

      const baselineCanvasY = pad + ascent;
      ctx.fillText(char, pad, baselineCanvasY);

      const img = ctx.getImageData(pad, 0, glyphW, ch).data;
      const contour = [];

      for (let x = 0; x < glyphW; x += step) {
        let topY = -1;
        for (let y = 0; y < ch; y++) {
          const alpha = img[(y * glyphW + x) * 4 + 3];
          if (alpha > 90) {
            topY = y;
            break;
          }
        }
        if (topY !== -1) {
          contour.push({
            dx: x,
            dy: topY - baselineCanvasY
          });
        }
      }

      const result = {
        contour,
        ascent,
        descent,
        width: glyphW
      };
      this.glyphCache.set(key, result);
      return result;
    }

    /**
     * Measure all [data-snow-text] letter contours & [data-snow-surface] top edges.
     * Preserves existing snow progress when rebuilding after minor layout updates.
     */
    rebuildCatchers(seedInitialDust = false) {
      this.scrollY = window.scrollY;
      this.scrollX = window.scrollX;

      const prevTextPiles = this.textCatchers.map((c) => c.bins.map((b) => b.pile));
      const prevSurfPiles = this.surfaceCatchers.map((c) => c.bins.map((b) => b.pile));

      this.textCatchers = [];
      this.surfaceCatchers = [];

      // 1. Build pixel-accurate letter catchers
      const textEls = document.querySelectorAll('[data-snow-text]');
      textEls.forEach((el, elIdx) => {
        const rect = el.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;

        const bins = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        let node;

        while ((node = walker.nextNode())) {
          const text = node.nodeValue;
          if (!text || !text.trim()) continue;

          const parentEl = node.parentElement;
          const style = window.getComputedStyle(parentEl);
          const fontSize = parseFloat(style.fontSize) || 48;
          const fontSpec = `${style.fontStyle} ${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
          const step = fontSize >= 52 ? 2 : 3;
          const maxPile = Math.max(5.5, Math.min(13.5, fontSize * 0.145));

          for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (/\s/.test(ch)) continue;

            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const charRect = range.getBoundingClientRect();
            if (charRect.width < 1 || charRect.height < 1) continue;

            const glyph = this.getGlyphTopContour(ch, fontSpec, fontSize, step);
            if (!glyph.contour.length) continue;

            const totalBox = glyph.ascent + glyph.descent;
            const baselineWorldY = charRect.top + this.scrollY + charRect.height * (glyph.ascent / totalBox);
            const charLeftWorldX = charRect.left + this.scrollX;
            const scaleX = charRect.width / Math.max(1, glyph.width);

            for (let k = 0; k < glyph.contour.length; k++) {
              const pt = glyph.contour[k];
              const worldX = charLeftWorldX + pt.dx * scaleX;
              const worldY = baselineWorldY + pt.dy - 1.2;

              // Subtle initial dusting on hero so snow-on-letters is immediately visible & grows live
              const isHero = el.hasAttribute('data-snow-hero');
              const initial = seedInitialDust && isHero
                ? (0.34 + Math.random() * 0.24) * maxPile
                : (seedInitialDust ? (0.18 + Math.random() * 0.16) * maxPile : 0);

              bins.push({
                x: worldX,
                y: worldY,
                w: step + 0.8,
                pile: initial,
                maxPile,
                glint: Math.random()
              });
            }
          }
        }

        if (bins.length) {
          // Restore previous snow height if rebuilding on resize/scroll
          const prev = prevTextPiles[elIdx];
          if (!seedInitialDust && prev && prev.length) {
            for (let i = 0; i < bins.length; i++) {
              const mappedIdx = Math.min(prev.length - 1, Math.floor((i / bins.length) * prev.length));
              bins[i].pile = Math.min(bins[i].maxPile, prev[mappedIdx]);
            }
          }

          // Compute bounding box for fast viewport culling
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          for (const b of bins) {
            if (b.x < minX) minX = b.x;
            if (b.x > maxX) maxX = b.x;
            if (b.y < minY) minY = b.y;
            if (b.y > maxY) maxY = b.y;
          }

          this.textCatchers.push({
            el,
            bins,
            bounds: { minX, maxX, minY, maxY },
            originLeft: rect.left + this.scrollX,
            originTop: rect.top + this.scrollY,
            dx: 0,
            dy: 0,
            isHero: el.hasAttribute('data-snow-hero')
          });
        }
      });

      // 2. Build surface catchers for images, tariff cards, bars & CTA boxes
      const surfaceEls = document.querySelectorAll('[data-snow-surface]');
      surfaceEls.forEach((el, elIdx) => {
        const rect = el.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 20) return;

        const style = window.getComputedStyle(el);
        const radiusL = Math.min(parseFloat(style.borderTopLeftRadius) || 0, rect.height * 0.5, rect.width * 0.25);
        const radiusR = Math.min(parseFloat(style.borderTopRightRadius) || 0, rect.height * 0.5, rect.width * 0.25);

        const maxPile = parseFloat(el.getAttribute('data-snow-max')) || 15;
        const step = 4;
        const startX = rect.left + this.scrollX + Math.max(4, radiusL * 0.35);
        const endX = rect.right + this.scrollX - Math.max(4, radiusR * 0.35);
        const topY = rect.top + this.scrollY + 1;
        const span = Math.max(step, endX - startX);
        const count = Math.floor(span / step);
        const bins = [];

        const isHeroSurface = el.hasAttribute('data-snow-hero');

        for (let i = 0; i <= count; i++) {
          const t = i / Math.max(1, count);
          const x = startX + i * step;

          // Taper max snow height gently at the left/right rounded edges
          const edgeFactor = Math.sin(Math.min(1, Math.min(t, 1 - t) * 7.5) * (Math.PI / 2));
          // Slight natural organic variation across the ledge
          const wave = 0.82 + 0.18 * Math.sin(i * 0.24 + elIdx * 1.7);
          const localMax = Math.max(3, maxPile * edgeFactor * wave);

          // Follow rounded corner drop-off near edges
          let cornerDrop = 0;
          const distL = x - (rect.left + this.scrollX);
          const distR = (rect.right + this.scrollX) - x;
          if (distL < radiusL) {
            const dx = radiusL - distL;
            cornerDrop = radiusL - Math.sqrt(Math.max(0, radiusL * radiusL - dx * dx));
          } else if (distR < radiusR) {
            const dx = radiusR - distR;
            cornerDrop = radiusR - Math.sqrt(Math.max(0, radiusR * radiusR - dx * dx));
          }

          const initial = seedInitialDust && isHeroSurface
            ? localMax * (0.38 + Math.random() * 0.22)
            : (seedInitialDust ? localMax * 0.18 : 0);

          bins.push({
            x,
            y: topY + cornerDrop,
            pile: initial,
            maxPile: localMax,
            icicleSeed: Math.sin(i * 1.9 + elIdx * 3.1) * 0.5 + 0.5
          });
        }

        const prev = prevSurfPiles[elIdx];
        if (!seedInitialDust && prev && prev.length) {
          for (let i = 0; i < bins.length; i++) {
            const mappedIdx = Math.min(prev.length - 1, Math.floor((i / bins.length) * prev.length));
            bins[i].pile = Math.min(bins[i].maxPile, prev[mappedIdx]);
          }
        }

        this.surfaceCatchers.push({
          el,
          bins,
          step,
          startX,
          endX,
          topY,
          originLeft: rect.left + this.scrollX,
          originTop: rect.top + this.scrollY,
          dx: 0,
          dy: 0,
          maxPile
        });
      });
    }

    /**
     * Sync live element offsets every frame so snow stays 100% pixel-locked
     * through hover lifts, reveal animations, image loads, and layout changes.
     */
    syncCatcherOffsets() {
      for (const c of this.textCatchers) {
        const r = c.el.getBoundingClientRect();
        c.dx = (r.left + this.scrollX) - c.originLeft;
        c.dy = (r.top + this.scrollY) - c.originTop;
      }
      for (const s of this.surfaceCatchers) {
        const r = s.el.getBoundingClientRect();
        s.dx = (r.left + this.scrollX) - s.originLeft;
        s.dy = (r.top + this.scrollY) - s.originTop;
      }
    }

    /**
     * Shake off all accumulated snow into a dramatic swirling puff of powder!
     */
    shakeOffSnow() {
      const viewTop = this.scrollY - 60;
      const viewBottom = this.scrollY + this.height + 60;

      const emitFromBins = (catcher, stride) => {
        const bins = catcher.bins;
        for (let i = 0; i < bins.length; i++) {
          const b = bins[i];
          const by = b.y + catcher.dy;
          const bx = b.x + catcher.dx;
          if (b.pile > 1.2 && by >= viewTop && by <= viewBottom && i % stride === 0) {
            this.puffParticles.push({
              x: bx - this.scrollX,
              y: by - this.scrollY - b.pile * 0.5,
              vx: (Math.random() - 0.5) * 4.8,
              vy: -1.6 - Math.random() * 3.4,
              r: 1.5 + Math.random() * 2.8,
              alpha: 0.92,
              life: 0.75 + Math.random() * 0.65
            });
          }
          b.pile = 0;
        }
      };

      this.textCatchers.forEach((c) => emitFromBins(c, 2));
      this.surfaceCatchers.forEach((c) => emitFromBins(c, 2));

      // Melt the crystalline frost frame when shaking off snow
      const frost = document.getElementById('frost-frame');
      if (frost) frost.classList.remove('is-frosted');
    }

    setMode(newMode) {
      if (!PRESETS[newMode]) return;
      this.mode = newMode;
      this.populateFlakes();

      const frost = document.getElementById('frost-frame');
      if (frost) {
        frost.classList.toggle('is-frosted', newMode === 'blizzard');
      }
    }

    bindEvents() {
      let resizeTimer;
      window.addEventListener('resize', () => {
        this.resizeCanvases();
        this.populateFlakes();
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => this.rebuildCatchers(false), 180);
      });

      window.addEventListener('scroll', () => {
        this.scrollY = window.scrollY;
        this.scrollX = window.scrollX;
      }, { passive: true });

      window.addEventListener('pointermove', (e) => {
        if (this.mouse.active) {
          this.mouse.vx = (e.clientX - this.mouse.x) * 0.35;
          this.mouse.vy = (e.clientY - this.mouse.y) * 0.35;
        }
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        this.mouse.active = true;

        // Interactive snow brushing: swipe cursor across snow on letters or images to puff it off!
        this.brushSnowAt(e.clientX, e.clientY, this.mouse.vx);
      }, { passive: true });

      window.addEventListener('pointerleave', () => {
        this.mouse.active = false;
      });

      // Smartphone touch-brush: gently puff snow away when sliding finger across screen
      window.addEventListener('touchmove', (e) => {
        if (!e.touches || !e.touches.length) return;
        const t = e.touches[0];
        this.brushSnowAt(t.clientX, t.clientY, 1.8);
      }, { passive: true });
    }

    brushSnowAt(screenX, screenY, vx) {
      const worldX = screenX + this.scrollX;
      const worldY = screenY + this.scrollY;
      const brushR = 26;

      const brushList = (catchers, isText) => {
        for (const c of catchers) {
          if (isText) {
            if (worldY < c.bounds.minY + c.dy - 32 || worldY > c.bounds.maxY + c.dy + 24) continue;
            if (worldX < c.bounds.minX + c.dx - 32 || worldX > c.bounds.maxX + c.dx + 32) continue;
          } else {
            if (Math.abs(worldY - (c.topY + c.dy)) > 36) continue;
            if (worldX < c.startX + c.dx - 30 || worldX > c.endX + c.dx + 30) continue;
          }

          for (const b of c.bins) {
            if (b.pile < 1.2) continue;
            const bx = b.x + c.dx;
            const by = b.y + c.dy;
            const dx = bx - worldX;
            const dy = (by - b.pile * 0.5) - worldY;
            if (dx * dx + dy * dy < brushR * brushR) {
              const removed = b.pile * 0.48;
              b.pile = Math.max(0, b.pile - removed);
              if (removed > 0.6 && this.puffParticles.length < 320 && Math.random() > 0.35) {
                this.puffParticles.push({
                  x: bx - this.scrollX,
                  y: by - this.scrollY - b.pile,
                  vx: vx * 0.45 + (Math.random() - 0.5) * 2.2,
                  vy: -0.9 - Math.random() * 1.8,
                  r: 1.2 + Math.random() * 2.1,
                  alpha: 0.85,
                  life: 0.6 + Math.random() * 0.45
                });
              }
            }
          }
        }
      };

      brushList(this.textCatchers, true);
      brushList(this.surfaceCatchers, false);
    }

    /**
     * Smooth lateral snow diffusion so piles form organic rounded pillows.
     */
    relaxBins(bins, maxSlope, maxGapX) {
      for (let i = 0; i < bins.length - 1; i++) {
        const a = bins[i];
        const b = bins[i + 1];
        if (Math.abs(b.x - a.x) > maxGapX || Math.abs(b.y - a.y) > 9) continue;
        const diff = a.pile - b.pile;
        if (diff > maxSlope) {
          const transfer = (diff - maxSlope) * 0.35;
          a.pile -= transfer;
          b.pile = Math.min(b.maxPile, b.pile + transfer);
        } else if (-diff > maxSlope) {
          const transfer = (-diff - maxSlope) * 0.35;
          b.pile -= transfer;
          a.pile = Math.min(a.maxPile, a.pile + transfer);
        }
      }
    }

    /**
     * Check if a falling snowflake collides with any visible text or surface catcher.
     */
    tryLandFlake(flake, depositMul) {
      const wx = flake.x + this.scrollX;
      const wy = flake.y + this.scrollY;
      const prevWy = wy - flake.vy - 3;

      // 1. Check Text Catchers (individual letters)
      for (let cIdx = 0; cIdx < this.textCatchers.length; cIdx++) {
        const c = this.textCatchers[cIdx];
        if (wy < c.bounds.minY + c.dy - 18 || prevWy > c.bounds.maxY + c.dy + 6) continue;
        if (wx < c.bounds.minX + c.dx - 6 || wx > c.bounds.maxX + c.dx + 6) continue;

        const bins = c.bins;
        for (let i = 0; i < bins.length; i++) {
          const b = bins[i];
          const bx = b.x + c.dx;
          const by = b.y + c.dy;
          if (Math.abs(wx - bx) <= b.w * 0.95) {
            const topSurface = by - b.pile;
            if (prevWy <= topSurface + 3 && wy >= topSurface - 2) {
              if (b.pile < b.maxPile) {
                const add = flake.mass * 0.95 * depositMul;
                b.pile = Math.min(b.maxPile, b.pile + add);
                if (i > 0 && Math.abs(bins[i - 1].x - b.x) < 7 && Math.abs(bins[i - 1].y - b.y) < 8) {
                  bins[i - 1].pile = Math.min(bins[i - 1].maxPile, bins[i - 1].pile + add * 0.42);
                }
                if (i < bins.length - 1 && Math.abs(bins[i + 1].x - b.x) < 7 && Math.abs(bins[i + 1].y - b.y) < 8) {
                  bins[i + 1].pile = Math.min(bins[i + 1].maxPile, bins[i + 1].pile + add * 0.42);
                }
                this.spawnSparkle(flake.x, topSurface - this.scrollY);
                return true;
              } else if (Math.random() < 0.35) {
                return true;
              }
            }
          }
        }
      }

      // 2. Check Image & Card Surface Catchers
      for (let sIdx = 0; sIdx < this.surfaceCatchers.length; sIdx++) {
        const s = this.surfaceCatchers[sIdx];
        const sx0 = s.startX + s.dx;
        const sx1 = s.endX + s.dx;
        const syTop = s.topY + s.dy;
        if (wx < sx0 || wx > sx1) continue;
        if (wy < syTop - s.maxPile - 8 || prevWy > syTop + 18) continue;

        const binIdx = Math.round((wx - sx0) / s.step);
        if (binIdx < 0 || binIdx >= s.bins.length) continue;

        const b = s.bins[binIdx];
        const topSurface = (b.y + s.dy) - b.pile;
        if (prevWy <= topSurface + 4 && wy >= topSurface - 2) {
          if (b.pile < b.maxPile) {
            const add = flake.mass * 1.05 * depositMul;
            b.pile = Math.min(b.maxPile, b.pile + add);
            if (binIdx > 0) {
              s.bins[binIdx - 1].pile = Math.min(s.bins[binIdx - 1].maxPile, s.bins[binIdx - 1].pile + add * 0.55);
            }
            if (binIdx < s.bins.length - 1) {
              s.bins[binIdx + 1].pile = Math.min(s.bins[binIdx + 1].maxPile, s.bins[binIdx + 1].pile + add * 0.55);
            }
            if (Math.random() > 0.55) {
              this.spawnSparkle(flake.x, topSurface - this.scrollY);
            }
            return true;
          } else if (Math.random() < 0.25) {
            return true;
          }
        }
      }

      return false;
    }

    spawnSparkle(x, y) {
      if (this.sparkles.length > 48) return;
      this.sparkles.push({
        x,
        y,
        life: 1,
        r: 2.2 + Math.random() * 2.8
      });
    }

    /**
     * Draw pillowy snow caps directly on top of individual letters.
     */
    drawTextSnow(ctx) {
      const viewTop = this.scrollY - 60;
      const viewBottom = this.scrollY + this.height + 60;

      for (const c of this.textCatchers) {
        if (c.bounds.maxY + c.dy < viewTop || c.bounds.minY + c.dy > viewBottom) continue;

        this.relaxBins(c.bins, 1.35, 6.5);

        const bins = c.bins;
        let segStart = 0;

        for (let i = 0; i <= bins.length; i++) {
          const isBreak =
            i === bins.length ||
            i > segStart && (
              Math.abs(bins[i].x - bins[i - 1].x) > 7.5 ||
              Math.abs(bins[i].y - bins[i - 1].y) > 10 ||
              bins[i].pile < 0.45
            );

          if (isBreak) {
            if (i - segStart >= 2) {
              this.drawSnowRibbon(ctx, bins, segStart, i - 1, true, c.dx, c.dy);
            } else if (i - segStart === 1 && bins[segStart].pile > 1.0) {
              const b = bins[segStart];
              const sx = b.x + c.dx - this.scrollX;
              const sy = b.y + c.dy - this.scrollY;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(sx, sy - b.pile * 0.45, Math.min(3.5, b.pile * 0.55), 0, Math.PI * 2);
              ctx.fill();
            }
            segStart = i;
            if (i < bins.length && bins[i].pile < 0.45) {
              segStart = i + 1;
            }
          }
        }
      }
    }

    /**
     * Draw organic snowdrifts resting along top borders of images, cards & buttons.
     */
    drawSurfaceSnow(ctx) {
      const viewTop = this.scrollY - 80;
      const viewBottom = this.scrollY + this.height + 80;

      for (const s of this.surfaceCatchers) {
        if (s.topY + s.dy < viewTop || s.topY + s.dy > viewBottom) continue;

        this.relaxBins(s.bins, 1.15, s.step + 2);

        const bins = s.bins;
        let segStart = -1;

        for (let i = 0; i <= bins.length; i++) {
          const active = i < bins.length && bins[i].pile > 0.6;
          if (active && segStart === -1) {
            segStart = i;
          } else if (!active && segStart !== -1) {
            if (i - segStart >= 3) {
              this.drawSnowRibbon(ctx, bins, segStart, i - 1, false, s.dx, s.dy);
            }
            segStart = -1;
          }
        }
      }
    }

    drawSnowRibbon(ctx, bins, startIdx, endIdx, isText, ox = 0, oy = 0) {
      const first = bins[startIdx];
      const last = bins[endIdx];
      const sx0 = first.x + ox - this.scrollX;
      const sy0 = first.y + oy - this.scrollY;

      let minTopY = Infinity;
      let maxBaseY = -Infinity;
      for (let i = startIdx; i <= endIdx; i++) {
        const py = bins[i].y + oy - this.scrollY;
        const top = py - bins[i].pile;
        if (top < minTopY) minTopY = top;
        if (py > maxBaseY) maxBaseY = py;
      }

      const lipDrop = isText ? 1.4 : 3.2;

      ctx.save();
      ctx.beginPath();

      // Left rounded start
      ctx.moveTo(sx0 - 1.5, sy0 + 0.5);

      // Smooth top contour using quadratic midpoint curves
      for (let i = startIdx; i <= endIdx; i++) {
        const b = bins[i];
        const x = b.x + ox - this.scrollX;
        const y = b.y + oy - this.scrollY - b.pile;
        if (i === startIdx) {
          ctx.lineTo(x, y);
        } else {
          const prev = bins[i - 1];
          const px = prev.x + ox - this.scrollX;
          const py = prev.y + oy - this.scrollY - prev.pile;
          const mx = (px + x) * 0.5;
          const my = (py + y) * 0.5;
          ctx.quadraticCurveTo(px, py, mx, my);
        }
      }

      const endX = last.x + ox - this.scrollX;
      const endY = last.y + oy - this.scrollY;
      ctx.lineTo(endX + 1.5, endY + 0.5);

      // Soft overhanging snow lip along the bottom edge (hugging letter/card rim)
      for (let i = endIdx; i >= startIdx; i--) {
        const b = bins[i];
        const x = b.x + ox - this.scrollX;
        const overhang = Math.min(lipDrop, b.pile * 0.25);
        const y = b.y + oy - this.scrollY + overhang;
        ctx.lineTo(x, y);
      }

      ctx.closePath();

      // Subtle cool icy shadow beneath the snowbank
      ctx.shadowColor = isText ? 'rgba(56, 189, 248, 0.32)' : 'rgba(2, 8, 23, 0.52)';
      ctx.shadowBlur = isText ? 6 : 10;
      ctx.shadowOffsetY = isText ? 1.5 : 3;

      // Crisp 3D alpine snow gradient (pure sunlit white crest -> pale glacier blue underside)
      const grad = ctx.createLinearGradient(0, minTopY, 0, maxBaseY + lipDrop);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.62, '#f1f8ff');
      grad.addColorStop(1, '#cbe7ff');
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate crystalline top highlight stroke
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = isText ? 0.8 : 1.1;
      ctx.stroke();

      // Delicate Crystal Icicles hanging gently beneath thicker snowbanks on images & cards
      if (!isText) {
        for (let i = startIdx + 2; i <= endIdx - 2; i += 4) {
          const b = bins[i];
          if (b.pile < 6.5 || (b.icicleSeed || 0) < 0.36) continue;
          const ix = b.x + ox - this.scrollX;
          const iy = b.y + oy - this.scrollY + Math.min(lipDrop, b.pile * 0.25);
          const icicleLen = (b.pile - 5.2) * (0.85 + (b.icicleSeed || 0.5) * 0.95);
          const halfW = Math.min(2.6, 1.2 + icicleLen * 0.11);

          const iceGrad = ctx.createLinearGradient(ix, iy, ix, iy + icicleLen);
          iceGrad.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
          iceGrad.addColorStop(0.55, 'rgba(125, 211, 252, 0.62)');
          iceGrad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');

          ctx.beginPath();
          ctx.moveTo(ix - halfW, iy - 0.5);
          ctx.lineTo(ix + halfW, iy - 0.5);
          ctx.lineTo(ix, iy + icicleLen);
          ctx.closePath();
          ctx.fillStyle = iceGrad;
          ctx.fill();

          // Subtle shimmering tip highlight
          const shimmer = 0.45 + 0.45 * Math.sin(this.time * 2.4 + i * 0.9);
          ctx.fillStyle = `rgba(255, 255, 255, ${shimmer * 0.7})`;
          ctx.beginPath();
          ctx.arc(ix, iy + icicleLen * 0.32, 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    drawCrystalFlake(ctx, x, y, r, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = `rgba(240, 249, 255, ${alpha})`;
      ctx.lineWidth = 0.85;
      for (let a = 0; a < 3; a++) {
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    }

    loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.time += dt;

      const cfg = PRESETS[this.mode];
      const windBase = Math.sin(this.time * 0.42) * cfg.windAmp + Math.sin(this.time * 1.15) * (cfg.windAmp * 0.35);

      // Decay mouse velocity
      this.mouse.vx *= 0.88;
      this.mouse.vy *= 0.88;

      // 1. Render Background Soft Bokeh Flakes
      const bg = this.bgCtx;
      bg.clearRect(0, 0, this.width, this.height);
      for (let i = 0; i < this.bgFlakes.length; i++) {
        const f = this.bgFlakes[i];
        f.y += f.vy * cfg.speedMul * (dt * 60);
        f.x += (f.vx + windBase * 0.45 + Math.sin(this.time * 0.8 + f.phase) * 0.25) * (dt * 60);

        if (f.y > this.height + 12) {
          f.y = -12;
          f.x = Math.random() * this.width;
        }
        if (f.x > this.width + 12) f.x = -12;
        if (f.x < -12) f.x = this.width + 12;

        bg.beginPath();
        bg.fillStyle = f.tint;
        bg.globalAlpha = f.alpha;
        bg.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        bg.fill();
      }
      bg.globalAlpha = 1;

      // 2. Render Foreground Snow Accumulation & Falling Flakes
      const fg = this.fgCtx;
      fg.clearRect(0, 0, this.width, this.height);

      // Keep every snow cap 100% pixel-locked to its live DOM element position
      this.syncCatcherOffsets();

      // Draw accumulated snow on images/cards AND individual letters
      this.drawSurfaceSnow(fg);
      this.drawTextSnow(fg);

      // Update & draw falling foreground snowflakes
      for (let i = 0; i < this.fgFlakes.length; i++) {
        const f = this.fgFlakes[i];

        // Gentle mouse airflow swirl
        if (this.mouse.active) {
          const dx = f.x - this.mouse.x;
          const dy = f.y - this.mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14000 && d2 > 4) {
            const force = (1 - d2 / 14000) * 1.4;
            f.x += (this.mouse.vx * 0.22 + (dx / Math.sqrt(d2)) * force);
            f.y += (this.mouse.vy * 0.14);
          }
        }

        const sway = Math.sin(this.time * 1.35 * f.wobble + f.phase) * 0.55;
        f.x += (f.vx + windBase + sway) * (dt * 60);
        f.y += f.vy * cfg.speedMul * (dt * 60);

        // Collision with letters & image surfaces
        if (this.tryLandFlake(f, cfg.depositMul)) {
          Object.assign(f, this.createFgFlake(false));
          continue;
        }

        if (f.y > this.height + 10) {
          Object.assign(f, this.createFgFlake(false));
        }
        if (f.x > this.width + 12) f.x = -10;
        if (f.x < -12) f.x = this.width + 10;

        if (f.crystal) {
          this.drawCrystalFlake(fg, f.x, f.y, f.r * 1.35, f.alpha);
        } else {
          fg.beginPath();
          fg.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          fg.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          fg.fill();
        }
      }

      // Update & draw brushed / shaken powder puff particles
      for (let i = this.puffParticles.length - 1; i >= 0; i--) {
        const p = this.puffParticles[i];
        p.x += p.vx * (dt * 60);
        p.y += p.vy * (dt * 60);
        p.vy += 0.11 * (dt * 60);
        p.vx *= 0.97;
        p.life -= dt * 1.15;
        if (p.life <= 0) {
          this.puffParticles.splice(i, 1);
          continue;
        }
        fg.beginPath();
        fg.fillStyle = `rgba(240, 249, 255, ${Math.max(0, p.alpha * p.life)})`;
        fg.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fg.fill();
      }

      // Draw tiny landing crystal sparkles
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.life -= dt * 2.2;
        if (sp.life <= 0) {
          this.sparkles.splice(i, 1);
          continue;
        }
        fg.save();
        fg.translate(sp.x, sp.y);
        fg.fillStyle = `rgba(255, 242, 194, ${sp.life * 0.95})`;
        const r = sp.r * sp.life;
        fg.beginPath();
        fg.moveTo(0, -r * 1.8);
        fg.lineTo(r * 0.45, -r * 0.45);
        fg.lineTo(r * 1.8, 0);
        fg.lineTo(r * 0.45, r * 0.45);
        fg.lineTo(0, r * 1.8);
        fg.lineTo(-r * 0.45, r * 0.45);
        fg.lineTo(-r * 1.8, 0);
        fg.lineTo(-r * 0.45, -r * 0.45);
        fg.closePath();
        fg.fill();
        fg.restore();
      }

      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.rkomSnowEngine = new SnowAccumulationEngine();
  });
})();
