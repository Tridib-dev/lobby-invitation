/**
 * ============================================================================
 *  RibbonEnvelope.jsx  —  a physically-animated "untie the ribbon" invitation
 * ============================================================================
 *
 *  A tied silk-ribbon bow on an envelope. The user taps / drags it, the bow is
 *  pulled undone (loops shrink, knot gets smaller, ribbon straightens from the
 *  pulled ends inward), the ribbon drops under gravity — heavy middle first —
 *  then the flap opens and the card slides out.
 *
 *  ----------------------------------------------------------------------------
 *  1. INSTALL
 *  ----------------------------------------------------------------------------
 *      npm i three gsap
 *
 *  Tested on three r128 – r160 and gsap 3.12. (From r165 on, light intensities
 *  are physically based and the look will be darker — pin three <= 0.160 to get
 *  exactly the feel of the original demo.)
 *
 *  ----------------------------------------------------------------------------
 *  2. QUICK START
 *  ----------------------------------------------------------------------------
 *      import RibbonEnvelope from './RibbonEnvelope';
 *
 *      // The component fills its parent, so give the parent a size:
 *      <div style={{ width: '100%', height: '100vh' }}>
 *        <RibbonEnvelope />
 *      </div>
 *
 *  ----------------------------------------------------------------------------
 *  3. USING YOUR OWN ENVELOPE  (the part you will touch most)
 *  ----------------------------------------------------------------------------
 *      <RibbonEnvelope
 *        envelope={{ width: 4.2, height: 2.85 }}          // proportions
 *        assets={{
 *          body: '/img/envelope-paper.jpg',               // wraps the envelope body
 *          flap: '/img/envelope-flap.png',                // the pointed flap
 *          card: '/img/my-invitation.png',                // the card inside
 *        }}
 *        ribbon={{ preset: 'sage', finish: 'satin' }}
 *      />
 *
 *  Every `assets` entry may be: a URL string, an <canvas>/<img> element,
 *  a THREE.Texture, or a function (THREE) => THREE.Texture. Leave one out and
 *  the built-in sample artwork is used for it.
 *
 *  Texture tips
 *    • body : applied to every face of the envelope box. Use a seamless tile
 *             or a full-face image; it is NOT auto-tiled.
 *    • flap : stretched over the flap. Left→right = envelope width.
 *             Top→bottom = the flap height (≈ 56 % of envelope height).
 *    • card : shown on the front of the card. Aspect ratio should match
 *             width:height ≈ 0.88*W : 0.86*H (≈ 1024×700 for the default size).
 *    • Memoise the `assets` object (useMemo) — changing an entry rebuilds the
 *      scene and restarts the animation.
 *
 *  If your envelope is much bigger/smaller than the default 4.2 × 2.85, the
 *  ribbon must scale with it. Use the helper:
 *
 *      const ribbon = fitRibbonToEnvelope({ width: 6, height: 4 });
 *      <RibbonEnvelope envelope={{ width: 6, height: 4 }} ribbon={ribbon} />
 *
 *  ----------------------------------------------------------------------------
 *  4. PROPS
 *  ----------------------------------------------------------------------------
 *   envelope   { width, height, thickness, centerY }      (rebuilds scene)
 *   ribbon     { preset, finish, textureStrength,         preset / finish /
 *                width, bowScale, tailLength }            textureStrength are
 *                                                         live; the rest rebuild
 *   physics    { gravity, fallBoost, centerHeaviness, dropKick, bendStiffness,
 *                damping, friction, maxSpeed, pullSpeed }  (all LIVE — change
 *                                                          them any time)
 *   assets     { body, flap, card }                        (rebuilds scene)
 *   cameraDistance   number, 1 = default framing (rebuilds scene)
 *   interactive      bool (default true) tap / drag the ribbon to untie
 *   autoUntieDelay   ms or null — untie automatically after mount
 *   reducedMotion    bool; default follows the OS "reduce motion" setting
 *   onStageChange    (stage) => void   'rest' | 'untying' | 'falling' |
 *                                      'opening' | 'open'
 *   onOpen           () => void        fired when the card is fully revealed
 *   className, style                   applied to the wrapper <div>
 *
 *  Imperative API (via ref):
 *      const ref = useRef();   <RibbonEnvelope ref={ref} />
 *      ref.current.untie();    // start the animation
 *      ref.current.replay();   // put everything back, tied again
 *      ref.current.getStage(); // current stage string
 *
 *  ----------------------------------------------------------------------------
 *  5. WHAT EACH VARIABLE DOES  (full table: RIBBON_PARAM_GUIDE, exported below)
 *  ----------------------------------------------------------------------------
 *  Values outside the HARD range are clamped automatically. Stay inside the
 *  SWEET SPOT for the exact feel of the original demo.
 *
 *  physics.*   (live)
 *    gravity          1.5 – 9    (sweet 3 – 6,   default 4.4)  base pull downward
 *    fallBoost        0.8 – 2.5  (sweet 1.2 – 2, default 1.6)  extra multiplier on
 *                                the drop; effective gravity = gravity × fallBoost
 *    centerHeaviness  0 – 2      (sweet 0.6 – 1.6, default 1.15) how much heavier
 *                                the middle is than the ends. Higher = middle
 *                                falls first and the ribbon makes a deeper "U"
 *    dropKick         0 – 3.5    (sweet 1 – 2.6, default 2.0)  downward speed
 *                                given to the middle at the instant of release
 *    bendStiffness    0.10 – 0.60 (sweet 0.2 – 0.45, default 0.34) low = floppy
 *                                silk that folds tightly; high = stiff grosgrain
 *    damping          0.86 – 0.98 (sweet 0.91 – 0.96, default 0.94) air drag.
 *                                Closer to 1 = floaty, swings longer
 *    friction         0.10 – 0.85 (sweet 0.2 – 0.55, default 0.35) grip against
 *                                the envelope / floor. High = ribbon sticks and
 *                                slides slowly down the paper
 *    maxSpeed         2 – 8      (sweet 3.5 – 6.5, default 5.2) speed limit for
 *                                any piece of ribbon. Stops tunnelling through
 *                                the envelope when gravity is high
 *    pullSpeed        0.6 – 1.6  (sweet 0.8 – 1.3, default 1.0) speed of the whole
 *                                untie sequence (and scales maxSpeed)
 *
 *  ribbon.*
 *    preset           'champagne' | 'ivory' | 'burgundy' | 'sage' | custom
 *                     { base, shadow, sheen } (hex numbers or CSS colours)
 *    finish           'satin' (glossy, anisotropic sheen) | 'grosgrain' (ribbed, matte)
 *    textureStrength  0 – 1.6    (sweet 0.6 – 1.2, default 1) woven-fabric relief
 *    width            0.14 – 0.34 (sweet 0.18 – 0.30, default 0.23)  ribbon width
 *    bowScale         0.7 – 1.3  (sweet 0.85 – 1.15, default 1) size of the loops
 *    tailLength       0.7 – 1.4  (sweet 0.8 – 1.2, default 1)  length of the tails
 *
 *  Handy "recipes" are exported as RIBBON_RECIPES, e.g.
 *      <RibbonEnvelope physics={RIBBON_RECIPES.lightChiffon} />
 *
 *  ----------------------------------------------------------------------------
 *  6. HOW THE ANIMATION WORKS (so you can tune with confidence)
 *  ----------------------------------------------------------------------------
 *   Stage 1  'untying'  – scripted pull (no physics). Tails are drawn outward,
 *            loops shrink into the knot, the knot shrinks, and the ribbon
 *            straightens starting from the pulled ends. Duration ≈ 1.15 s ÷ pullSpeed.
 *   Stage 2  'falling'  – on the exact frame the ribbon is straight, a
 *            chain-physics simulation takes over (gravity, bend resistance,
 *            drag, friction, collision with the envelope & floor).
 *   Stage 3  'opening'  – flap rotates open, card slides up.
 *   Stage 4  'open'     – done; call ref.replay() to reset.
 *
 *  Physics parameters only affect stage 2. pullSpeed also changes stage 1 & 3.
 * ============================================================================
 */

import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

// ============================================================================
//  DEFAULTS, RANGES AND DOCUMENTATION OF EVERY VARIABLE
// ============================================================================

export const RIBBON_PRESETS = {
  champagne: { base: 0xe6bd64, shadow: 0x9c6e1e, sheen: 0xfff3c4 },
  ivory:     { base: 0xf5efe2, shadow: 0xb5a894, sheen: 0xffffff },
  burgundy:  { base: 0x8f0f36, shadow: 0x3c0714, sheen: 0xd0446c },
  sage:      { base: 0x4d7d57, shadow: 0x26472e, sheen: 0xb8e6c1 },
};

/**
 * Every tunable number: default, hard limits (values are clamped to these),
 * the "sweet" range that keeps the original feel, and what it does.
 */
export const RIBBON_PARAM_GUIDE = {
  physics: {
    gravity: {
      default: 4.4, min: 1.5, max: 9, sweet: [3, 6], unit: 'm/s²',
      what: 'Base downward acceleration of the ribbon after it is released.',
      low: 'Slow, dreamy drift.', high: 'Snaps down; looks heavy and rushed.',
    },
    fallBoost: {
      default: 1.6, min: 0.8, max: 2.5, sweet: [1.2, 2.0], unit: '×',
      what: 'Multiplier on gravity used only for the ribbon drop (effective gravity = gravity × fallBoost). Lets you make the fall punchier without changing gravity.',
      low: 'Floaty fall.', high: 'Very fast, can look cartoonish.',
    },
    centerHeaviness: {
      default: 1.15, min: 0, max: 2, sweet: [0.6, 1.6], unit: 'weight',
      what: 'How much heavier the middle of the ribbon is than its ends. The middle drops first and drags the ends after it.',
      low: 'Whole ribbon falls evenly, almost flat.', high: 'Deep “U” — the middle plunges while the ends lag far behind.',
    },
    dropKick: {
      default: 2.0, min: 0, max: 3.5, sweet: [1, 2.6], unit: 'm/s',
      what: 'Initial downward speed given to the middle of the ribbon at the instant of release, so the fall starts crisply instead of from a standstill.',
      low: 'Gentle start, slight pause feeling.', high: 'Ribbon is thrown downward.',
    },
    bendStiffness: {
      default: 0.34, min: 0.10, max: 0.60, sweet: [0.2, 0.45], unit: '0–1',
      what: 'How strongly the ribbon resists folding sharply (a minimum-distance rule between every other point).',
      low: 'Floppy silk; folds and crumples tightly.', high: 'Stiff grosgrain; keeps wide, smooth curves.',
    },
    damping: {
      default: 0.94, min: 0.86, max: 0.98, sweet: [0.91, 0.96], unit: 'fraction kept',
      what: 'Share of velocity kept each step (air resistance).',
      low: 'Thick air, ribbon stops quickly.', high: 'Swings and wobbles for a long time.',
    },
    friction: {
      default: 0.35, min: 0.10, max: 0.85, sweet: [0.2, 0.55], unit: '0–1',
      what: 'Grip when the ribbon touches the envelope or floor.',
      low: 'Slips off quickly.', high: 'Sticks to the paper and slides slowly.',
    },
    maxSpeed: {
      default: 5.2, min: 2, max: 8, sweet: [3.5, 6.5], unit: 'm/s',
      what: 'Speed limit for any piece of ribbon (multiplied by pullSpeed). Protects against tunnelling through the envelope.',
      low: 'Slow-motion look whatever gravity is.', high: 'No limit in practice; may clip through at high gravity.',
    },
    pullSpeed: {
      default: 1.0, min: 0.6, max: 1.6, sweet: [0.8, 1.3], unit: '×',
      what: 'Speed of the whole untie sequence (pull, flap, card). Also scales maxSpeed.',
      low: 'Slow, luxurious reveal.', high: 'Quick, snappy reveal.',
    },
  },
  ribbon: {
    textureStrength: {
      default: 1, min: 0, max: 1.6, sweet: [0.6, 1.2], unit: '×',
      what: 'Strength of the woven fabric relief and tiny puckers.',
      low: 'Perfectly smooth plastic-like ribbon.', high: 'Very rough, fuzzy fabric.',
    },
    width: {
      default: 0.23, min: 0.14, max: 0.34, sweet: [0.18, 0.30], unit: 'scene units',
      what: 'Width of the ribbon. The knot scales with it. (Rebuilds the scene.)',
      low: 'Thin ribbon.', high: 'Wide ribbon; loops start to close up, so also raise bowScale a little.',
    },
    bowScale: {
      default: 1, min: 0.7, max: 1.3, sweet: [0.85, 1.15], unit: '×',
      what: 'Size of the two bow loops. (Rebuilds the scene.)',
      low: 'Small neat bow.', high: 'Big floppy bow.',
    },
    tailLength: {
      default: 1, min: 0.7, max: 1.4, sweet: [0.8, 1.2], unit: '×',
      what: 'Length of the two hanging tails. (Rebuilds the scene.)',
      low: 'Short tails.', high: 'Long tails; past 1.3 they can reach the bottom of the envelope.',
    },
  },
  envelope: {
    width:     { default: 4.2,  min: 2, max: 8,   what: 'Envelope width in scene units.' },
    height:    { default: 2.85, min: 1.5, max: 6, what: 'Envelope height in scene units.' },
    thickness: { default: 0.16, min: 0.06, max: 0.4, what: 'Envelope depth. Keep it thin — the ribbon wraps around it.' },
    centerY:   { default: 0.24, min: -1, max: 1, what: 'Vertical position of the envelope in the scene.' },
  },
  scene: {
    cameraDistance: {
      default: 1, min: 0.6, max: 2, sweet: [0.8, 1.3], unit: '×',
      what: 'Camera distance multiplier. >1 zooms out (more room for the ribbon to fall).',
    },
  },
};

export const RIBBON_DEFAULTS = {
  physics: Object.fromEntries(Object.entries(RIBBON_PARAM_GUIDE.physics).map(([k, v]) => [k, v.default])),
  ribbon: {
    preset: 'champagne', finish: 'satin',
    ...Object.fromEntries(Object.entries(RIBBON_PARAM_GUIDE.ribbon).map(([k, v]) => [k, v.default])),
  },
  envelope: Object.fromEntries(Object.entries(RIBBON_PARAM_GUIDE.envelope).map(([k, v]) => [k, v.default])),
  cameraDistance: 1,
};

/** Ready-made physics feels. Pass as `physics={RIBBON_RECIPES.heavySatin}`. */
export const RIBBON_RECIPES = {
  default:       { ...RIBBON_DEFAULTS.physics },
  heavySatin:    { gravity: 5.6, fallBoost: 1.7, centerHeaviness: 1.5, dropKick: 2.4, bendStiffness: 0.26, damping: 0.95, friction: 0.30, maxSpeed: 6.0, pullSpeed: 0.9 },
  lightChiffon:  { gravity: 3.2, fallBoost: 1.3, centerHeaviness: 0.7, dropKick: 1.2, bendStiffness: 0.18, damping: 0.96, friction: 0.25, maxSpeed: 4.0, pullSpeed: 0.9 },
  stiffGrosgrain:{ gravity: 4.6, fallBoost: 1.6, centerHeaviness: 1.0, dropKick: 1.8, bendStiffness: 0.45, damping: 0.93, friction: 0.45, maxSpeed: 5.2, pullSpeed: 1.0 },
  snappy:        { gravity: 6.0, fallBoost: 1.9, centerHeaviness: 1.3, dropKick: 2.6, bendStiffness: 0.34, damping: 0.92, friction: 0.35, maxSpeed: 6.5, pullSpeed: 1.3 },
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function num(group, key, value) {
  const g = RIBBON_PARAM_GUIDE[group][key];
  const n = typeof value === 'number' && isFinite(value) ? value : g.default;
  return clamp(n, g.min, g.max);
}

/** Returns ribbon sizes that suit an envelope of any size (reference: 4.2 × 2.85). */
export function fitRibbonToEnvelope({ width = 4.2, height = 2.85 } = {}) {
  const s = clamp(Math.min(width / 4.2, height / 2.85), 0.5, 1.6);
  return {
    width: clamp(0.23 * s, 0.14, 0.34),
    bowScale: clamp(s, 0.7, 1.3),
    tailLength: clamp(s, 0.7, 1.4),
  };
}

function resolvePreset(p) {
  if (!p) return RIBBON_PRESETS.champagne;
  if (typeof p === 'string') return RIBBON_PRESETS[p] || RIBBON_PRESETS.champagne;
  return { ...RIBBON_PRESETS.champagne, ...p };
}

function resolveTexture(src, fallbackFactory, owned) {
  let tex = null;
  if (src && src.isTexture) return src;                // caller owns it, we never dispose it
  if (typeof src === 'function') {
    const t = src(THREE);
    if (t && t.isTexture) return t;
  } else if (typeof src === 'string') {
    tex = new THREE.TextureLoader().load(src);
  } else if (src && typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement) {
    tex = new THREE.CanvasTexture(src);
  } else if (src) {
    tex = new THREE.Texture(src);
    tex.needsUpdate = true;
  }
  if (!tex) tex = fallbackFactory();
  tex.anisotropy = 8;
  owned.push(tex);
  return tex;
}

// ============================================================================
//  PROCEDURAL SAMPLE ARTWORK + SILK WEAVE MAP (used when no asset is supplied)
// ============================================================================

      function createDamaskEnvelopeTexture() {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#5c1d24';
        ctx.fillRect(0, 0, 512, 512);

        ctx.strokeStyle = 'rgba(42, 10, 14, 0.38)';
        ctx.fillStyle = 'rgba(42, 10, 14, 0.26)';
        ctx.lineWidth = 1.5;
        const step = 32;
        for (let y = 0; y < 512; y += step) {
          for (let x = 0; x < 512; x += step) {
            const ox = (y / step) % 2 === 0 ? 0 : step / 2;
            const cx = x + ox;
            const cy = y;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 10);
            ctx.quadraticCurveTo(cx + 8, cy, cx, cy + 10);
            ctx.quadraticCurveTo(cx - 8, cy, cx, cy - 10);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx, cy, 3, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2.5, 2.0);
        return tex;
      }

      function createFlapTexture() {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 360;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#68232b';
        ctx.fillRect(0, 0, 512, 360);

        ctx.save();
        ctx.translate(256, 130);
        ctx.strokeStyle = '#d7b377';
        ctx.fillStyle = '#d7b377';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, -68);
        ctx.lineTo(54, 0);
        ctx.lineTo(0, 68);
        ctx.lineTo(-54, 0);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, 42);
        ctx.lineTo(0, -40);
        ctx.stroke();
        for (let i = -2; i <= 2; i++) {
          const ly = i * 14;
          const lw = 24 - Math.abs(i) * 5;
          ctx.beginPath();
          ctx.ellipse(-lw * 0.5, ly, lw * 0.45, 4, -0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(lw * 0.5, ly, lw * 0.45, 4, 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        const tex = new THREE.CanvasTexture(c);
        tex.anisotropy = 4;
        return tex;
      }

      function createInvitationCardTexture() {
        const c = document.createElement('canvas');
        c.width = 1024; c.height = 700;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fffdf8';
        ctx.fillRect(0, 0, 1024, 700);
        ctx.strokeStyle = '#c5a467';
        ctx.lineWidth = 4;
        ctx.strokeRect(36, 36, 952, 628);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(50, 50, 924, 600);

        ctx.save();
        ctx.translate(512, 140);
        ctx.strokeStyle = '#c5a467';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#68232b';
        ctx.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('E & A', 0, 2);
        ctx.restore();

        ctx.fillStyle = '#6b5e53';
        ctx.font = '500 20px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TOGETHER WITH THEIR FAMILIES', 512, 232);

        ctx.fillStyle = '#2b231d';
        ctx.font = '600 68px "Cormorant Garamond", Georgia, serif';
        ctx.fillText('Elena & Julian', 512, 320);

        ctx.fillStyle = '#68232b';
        ctx.font = 'italic 400 32px "Cormorant Garamond", Georgia, serif';
        ctx.fillText('cordially invite you to celebrate their wedding', 512, 388);

        ctx.strokeStyle = '#d8c39a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(350, 435);
        ctx.lineTo(674, 435);
        ctx.stroke();

        ctx.fillStyle = '#3d342c';
        ctx.font = '500 26px "Cormorant Garamond", Georgia, serif';
        ctx.fillText('SATURDAY, OCTOBER 24  •  FIVE O’CLOCK', 512, 492);

        ctx.fillStyle = '#6b5e53';
        ctx.font = '400 22px "Inter", sans-serif';
        ctx.fillText('Villa Aurelia, Lake Como', 512, 540);

        const tex = new THREE.CanvasTexture(c);
        tex.anisotropy = 8;
        return tex;
      }

      function createSoftShadowTexture() {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 64;
        const ctx = c.getContext('2d');
        const grad = ctx.createRadialGradient(128, 32, 10, 128, 32, 120);
        grad.addColorStop(0, 'rgba(0,0,0,0.58)');
        grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 64);
        return new THREE.CanvasTexture(c);
      }

      // Procedural satin / grosgrain weave map (tileable).
      //   R = satin warp-thread relief   (threads run along the ribbon length)
      //   G = grosgrain rib relief       (ribs run across the ribbon width)
      //   B = fibre noise
      function createSilkWeaveTexture(maxAniso) {
        const S = 256;
        const c = document.createElement('canvas');
        c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        const img = ctx.createImageData(S, S);
        const d = img.data;

        let seed = 1337;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

        const THREADS = 64, rowH = S / THREADS;
        const CELLS = 8;
        const cellVal = [], threadTone = [];
        for (let t = 0; t < THREADS; t++) {
          const row = [];
          for (let k = 0; k < CELLS; k++) row.push(rnd());
          cellVal.push(row);
          threadTone.push(rnd());
        }
        const RIBS = 8, ribW = S / RIBS;
        const ribJit = [];
        for (let k = 0; k < RIBS; k++) ribJit.push(rnd());

        for (let y = 0; y < S; y++) {
          const t = Math.floor(y / rowH);
          const fy = (y % rowH) / rowH;
          const round = Math.sin(Math.PI * fy);
          for (let x = 0; x < S; x++) {
            const fx = (x / S) * CELLS;
            const k0 = Math.floor(fx) % CELLS, k1 = (k0 + 1) % CELLS;
            let f = fx - Math.floor(fx); f = f * f * (3 - 2 * f);
            const floatVal = cellVal[t][k0] * (1 - f) + cellVal[t][k1] * f;
            const satin = Math.min(1, (0.55 + 0.45 * round) * (0.82 + 0.18 * threadTone[t]) * (0.90 + 0.10 * floatVal));

            const rk = Math.floor(x / ribW);
            const ph = (x % ribW) / ribW;
            const rib = Math.pow(Math.sin(Math.PI * ph), 0.7) * (0.88 + 0.12 * ribJit[rk]) * (0.92 + 0.08 * round);

            const fibre = 0.5 + (rnd() - 0.5) * 0.9;

            const i = (y * S + x) * 4;
            d[i]     = Math.round(Math.max(0, Math.min(1, satin)) * 255);
            d[i + 1] = Math.round(Math.max(0, Math.min(1, rib)) * 255);
            d[i + 2] = Math.round(Math.max(0, Math.min(1, fibre)) * 255);
            d[i + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = maxAniso || 4;
        return tex;
      }



// ============================================================================
//  SCENE FACTORY  (plain three.js — the React component below just wraps it)
// ============================================================================

function createRibbonEnvelopeScene(mount, cfg, live) {
  const { envelope, ribbonWidth, bowScale, tailLength, cameraDistance, assets } = cfg;
  const physicsConfig = live.physics;               // mutated live by the React wrapper
  const WR = ribbonWidth / 0.23;                    // ribbon-width ratio (knot scales with it)
  const HALF_W_RIBBON = ribbonWidth / 2;
  const BOW_SCALE = bowScale;
  const TAIL_LEN = tailLength;
  const owned = [];                                 // textures created here (disposed on cleanup)
  const initPreset = resolvePreset(live.preset);
  const { width: EW, height: EH, thickness: ET, centerY: ECY } = envelope;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const size = () => ({ w: Math.max(1, mount.clientWidth), h: Math.max(1, mount.clientHeight) });
  function updateCamera() {
    const { w, h } = size();
    const aspect = w / h;
    camera.aspect = aspect;
    const distScale = (aspect < 0.85 ? 1.50 : aspect < 1.15 ? 1.22 : 1.0) * (EW / 4.2) * cameraDistance;
    camera.position.set(0, 0.20, 8.0 * distScale);
    camera.lookAt(0, 0.08, 0);
    camera.updateProjectionMatrix();
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  // keep the look identical on every three version
  if (THREE.LinearSRGBColorSpace !== undefined && 'outputColorSpace' in renderer) renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  if ('useLegacyLights' in renderer) renderer.useLegacyLights = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  {
    const { w, h } = size();
    renderer.setSize(w, h);
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.style.display = 'block';
  mount.appendChild(renderer.domElement);
  updateCamera();

  scene.add(new THREE.HemisphereLight(0xfff5e4, 0x2b1e1b, 0.45));
  const keyLight = new THREE.DirectionalLight(0xfff4de, 1.05);
  keyLight.position.set(-3.5, 5.2, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xffe5bd, 0.55);
  rimLight.position.set(4.8, 2.5, 3.8);
  scene.add(rimLight);

  const shadowTex = createSoftShadowTexture(); owned.push(shadowTex);
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(EW * 1.18, 0.85),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, ECY - EH * 0.5 - 0.55, 0);
  scene.add(shadowPlane);

  const envelopeGroup = new THREE.Group();
  envelopeGroup.position.set(0, ECY, 0);
  scene.add(envelopeGroup);

  const bodyTex = resolveTexture(assets.body, createDamaskEnvelopeTexture, owned);
  const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.78, metalness: 0.04 });
  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(EW, EH, ET), bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  envelopeGroup.add(bodyMesh);

  const flapShape = new THREE.Shape();
  flapShape.moveTo(-EW / 2 + 0.02, 0);
  flapShape.lineTo(EW / 2 - 0.02, 0);
  flapShape.quadraticCurveTo(EW * 0.38, -EH * 0.32, EW * 0.22, -EH * 0.34);
  flapShape.quadraticCurveTo(EW * 0.14, -EH * 0.44, 0.16, -EH * 0.46);
  flapShape.quadraticCurveTo(0, -EH * 0.54, -0.16, -EH * 0.46);
  flapShape.quadraticCurveTo(-EW * 0.14, -EH * 0.44, -EW * 0.22, -EH * 0.34);
  flapShape.quadraticCurveTo(-EW * 0.38, -EH * 0.32, -EW / 2 + 0.02, 0);
  flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
    depth: 0.015, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2,
  });
  const posAttr = flapGeo.attributes.position;
  const uvAttr = flapGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    uvAttr.setXY(i, (posAttr.getX(i) + EW / 2) / EW, 1.0 + posAttr.getY(i) / (EH * 0.56));
  }
  const flapTex = resolveTexture(assets.flap, createFlapTexture, owned);
  const flapMat = new THREE.MeshStandardMaterial({ map: flapTex, roughness: 0.72, metalness: 0.08 });
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, EH / 2, ET / 2 + 0.005);
  const flapMesh = new THREE.Mesh(flapGeo, flapMat);
  flapMesh.castShadow = true;
  flapMesh.receiveShadow = true;
  flapPivot.add(flapMesh);
  envelopeGroup.add(flapPivot);

  const cardTex = resolveTexture(assets.card, createInvitationCardTexture, owned);
  const cardMat = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.58, metalness: 0.04 });
  const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.8 });
  const cardGeo = new THREE.BoxGeometry(EW * 0.88, EH * 0.86, 0.025);
  const cardMesh = new THREE.Mesh(cardGeo, [cardEdgeMat, cardEdgeMat, cardEdgeMat, cardEdgeMat, cardMat, cardEdgeMat]);
  cardMesh.position.set(0, 0, 0);
  cardMesh.castShadow = true;
  cardMesh.receiveShadow = true;
  envelopeGroup.add(cardMesh);

  // ==========================================================================
  //  SILK SHADER
  // ==========================================================================
      const silkMaterial = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: {
          uBaseColor: { value: new THREE.Color(initPreset.base) },
          uShadowColor: { value: new THREE.Color(initPreset.shadow) },
          uSheenColor: { value: new THREE.Color(initPreset.sheen) },
          uLightDir1: { value: new THREE.Vector3(-3.5, 5.2, 6.2).normalize() },
          uLightDir2: { value: new THREE.Vector3(4.8, 2.5, 3.8).normalize() },
          uWeave: { value: createSilkWeaveTexture(renderer.capabilities.getMaxAnisotropy()) },
          uTexStrength: { value: 1.0 },   // fabric texture amount
          uGrosgrain: { value: 0.0 },     // 0 = satin, 1 = grosgrain
          uTie: { value: 1.0 },           // 1 = tied (more creasing at the knot), 0 = loose
          uTiles: { value: new THREE.Vector2(37.0, 0.44) } // weave tiles along length / across width
        },
        vertexShader: `
          attribute vec3 aTan;
          attribute vec3 aBin;
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          varying vec3 vTanW;
          varying vec3 vBinW;

          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vNormalW = normalize(mat3(modelMatrix) * normal);
            vTanW = normalize(mat3(modelMatrix) * aTan);
            vBinW = normalize(mat3(modelMatrix) * aBin);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uBaseColor;
          uniform vec3 uShadowColor;
          uniform vec3 uSheenColor;
          uniform vec3 uLightDir1;
          uniform vec3 uLightDir2;
          uniform sampler2D uWeave;
          uniform float uTexStrength;
          uniform float uGrosgrain;
          uniform float uTie;
          uniform vec2 uTiles;

          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          varying vec3 vTanW;
          varying vec3 vBinW;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float pow2(float d, float sigma) {
            float q = d / sigma;
            return q * q;
          }

          // height field used for bump: satin threads or grosgrain ribs
          float reliefAt(vec2 uv) {
            vec3 w = texture2D(uWeave, uv).rgb;
            return mix(w.r * 0.55, w.g * 0.85 + w.r * 0.15, uGrosgrain);
          }

          // Ward anisotropic specular: tight along the threads (T), broad across them (B).
          // On a bent ribbon this produces the classic satin light bands.
          float wardAniso(vec3 N, vec3 T, vec3 B, vec3 L, vec3 V, float ax, float ay) {
            vec3 H = normalize(L + V);
            float nH = max(dot(N, H), 0.0);
            float nL = max(dot(N, L), 0.0);
            float hT = dot(H, T) / ax;
            float hB = dot(H, B) / ay;
            float e = exp(-2.0 * (hT * hT + hB * hB) / (1.0 + nH));
            return e * smoothstep(0.0, 0.25, nL);
          }

          void main() {
            vec3 N = normalize(vNormalW);
            if (!gl_FrontFacing) N = -N;
            vec3 V = normalize(vViewDir);
            vec3 T = normalize(vTanW);
            vec3 B = normalize(vBinW);

            vec2 muv = vec2(vUv.x * uTiles.x, vUv.y * uTiles.y);
            vec3 w = texture2D(uWeave, muv).rgb;
            float thread = mix(w.r, 0.75 + 0.25 * w.g, uGrosgrain);

            // ---- surface relief: weave bump + soft fabric puckers + woven edge ridge
            float e = 1.5 / 256.0;
            float hx = reliefAt(muv + vec2(e, 0.0)) - reliefAt(muv - vec2(e, 0.0));
            float hy = reliefAt(muv + vec2(0.0, e)) - reliefAt(muv - vec2(0.0, e));
            vec3 bump = (T * hx + B * hy) * 0.35 * uTexStrength;

            float x = vUv.x;
            float v = vUv.y;
            float wr  = sin(x * 210.0 + sin(x * 47.0) * 1.8 + v * 1.7);
            float wr2 = sin(x * 517.0 + v * 3.1 + 2.0);
            float knotMask = min(1.0, exp(-pow2(x - 0.07, 0.05)) + exp(-pow2(x - 0.22, 0.05)) + exp(-pow2(x - 0.78, 0.05)) + exp(-pow2(x - 0.93, 0.05))) * 0.9 * uTie;
            float loopMask = (exp(-pow2(x - 0.145, 0.06)) + exp(-pow2(x - 0.855, 0.06))) * 0.4 * uTie;
            float pucker = (0.35 + knotMask + loopMask) * uTexStrength;
#ifdef KNOT
            pucker *= 0.2;
#endif
            float wave1 = sin(x * 58.0 + sin(x * 9.0) * 2.2 + v * 1.4);
            float wave2 = sin(x * 23.0 + 1.7 + v * 2.6);
            float waveMask = (0.55 + 0.45 * knotMask + 0.5 * loopMask) * uTexStrength;
#ifdef KNOT
            waveMask *= 0.12;
#endif
            bump += T * (wave1 * 0.17 + wave2 * 0.09) * waveMask;
            bump += B * (wave2 * 0.10 + wave1 * 0.05) * waveMask;
            bump += T * (wr * 0.07 + wr2 * 0.025) * pucker;
            bump += B * (wr2 * 0.02) * pucker;

            float edgeD = min(v, 1.0 - v);
            float a = (edgeD - 0.045) / 0.022;
            float lip = exp(-a * a);
#ifdef KNOT
            lip = 0.0;
#endif
            float dLip = -2.0 * a / 0.022 * lip * (v < 0.5 ? 1.0 : -1.0);
            bump += B * dLip * 0.003 * uTexStrength;

            float valley = 0.0;
#ifdef KNOT
            // soft gathered pleats: calm in the middle, converging toward the ends where the loops enter
            float th = vUv.x / 0.0525;
            float endW = abs(v - 0.5) * 2.0;
            endW = endW * endW;
            float pleat = sin(th * 6.2831853 * 9.0 + sin(th * 6.2831853 * 2.0) * 0.8);
            bump += T * pleat * (0.04 + 0.30 * endW) * uTexStrength;
            valley = smoothstep(0.1, 1.0, -pleat) * endW;
#endif
            N = normalize(N - bump);
            vec3 Tt = normalize(T - N * dot(N, T));
            vec3 Bt = cross(N, Tt);

            // ---- base shading
            float diff1 = max(dot(N, uLightDir1), 0.0);
            float diff2 = max(dot(N, uLightDir2), 0.0);
            float hemi = 0.5 + 0.5 * N.y;
            float lightAmt = clamp(0.16 + 0.62 * diff1 + 0.22 * diff2 + 0.08 * hemi, 0.0, 1.0);
            vec3 color = mix(uShadowColor, uBaseColor, lightAmt);

            // ---- albedo detail
            color *= mix(1.0, 0.72 + 0.38 * thread, uTexStrength * 0.55);
            color *= 1.0 + (w.b - 0.5) * 0.06 * uTexStrength;
            float mott = sin(x * 37.0 + 1.0) * sin(x * 91.0 + v * 3.0);
            color *= 1.0 + mott * 0.03 * uTexStrength;

            // edge: darker outer turn, subtle pin-stripe set in from the selvedge
            float b2 = (edgeD - 0.115) / 0.010;
            float pin = exp(-b2 * b2);
#ifdef KNOT
            pin = 0.0;
            float rim = 1.0 - smoothstep(0.0, 0.26, edgeD);
            color *= 1.0 - 0.34 * rim;
            color *= 1.0 - 0.16 * valley;
#else
            float rim = 1.0 - smoothstep(0.0, 0.03, edgeD);
            color *= 1.0 - 0.22 * rim;
#endif
            color *= 1.0 - 0.045 * pin * uTexStrength;
            color += uSheenColor * lip * 0.025 * uTexStrength;

            // contact shadow inside the knot
            float knotAO = min(1.0, exp(-pow2(x - 0.07, 0.04)) + exp(-pow2(x - 0.22, 0.04)) + exp(-pow2(x - 0.78, 0.04)) + exp(-pow2(x - 0.93, 0.04)));
            color *= 1.0 - 0.18 * knotAO * uTie;

            // ---- anisotropic satin sheen
            float weaveSpec = mix(1.0, 0.65 + 0.7 * thread, uTexStrength * 0.7);
            float finish = mix(1.0, 0.45, uGrosgrain);
#ifdef KNOT
            finish *= 0.28;
#endif
            float s1 = wardAniso(N, Tt, Bt, uLightDir1, V, 0.24, 0.45);
            float s2 = wardAniso(N, Tt, Bt, uLightDir2, V, 0.28, 0.50);
            float glow = wardAniso(N, Tt, Bt, uLightDir1, V, 0.45, 0.90);
            color += uSheenColor * (s1 * 0.80 + s2 * 0.40) * weaveSpec * finish;
            color += uBaseColor * glow * 0.25 * finish;

            // soft studio reflections sliding over the satin as it undulates
            vec3 R = reflect(-V, N);
            float box1 = smoothstep(0.62, 0.98, dot(R, normalize(vec3(-0.45, 0.55, 0.70))));
            float box2 = smoothstep(0.70, 0.99, dot(R, normalize(vec3(0.75, 0.25, 0.60))));
            float floorDark = smoothstep(0.15, -0.55, R.y);
            color *= 1.0 - 0.18 * floorDark * finish;
            color += uSheenColor * (box1 * 0.30 + box2 * 0.15) * finish;

            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
            color += uSheenColor * fresnel * 0.22;

            float microGrain = (hash(gl_FragCoord.xy) - 0.5) * 0.018;
            color *= (1.0 + microGrain);

            gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
          }
        `
      });



      const knotMaterial = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: silkMaterial.uniforms,      // shares colour / texture controls with the ribbon
        vertexShader: silkMaterial.vertexShader,
        fragmentShader: silkMaterial.fragmentShader,
        defines: { KNOT: 1 }
      });

      function buildKnotGeometry() {
        const HALF_W = 0.125 * WR, RY = 0.148 * WR, RZ = 0.078 * WR;
        const NU = 36, NV = 72;
        const EXP = 2.0 / 2.7;               // squircle cross-section (rounded rectangle)
        const sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), EXP);
        function P(f, th) {
          const fc = Math.max(-1, Math.min(1, f));
          const prof = (0.72 + 0.28 * Math.cos(fc * Math.PI / 2)) * (1 - Math.pow(Math.abs(fc), 14));
          return [fc * HALF_W, RY * prof * sp(Math.sin(th)), RZ * prof * sp(Math.cos(th))];
        }
        const cnt = (NU + 1) * (NV + 1);
        const pos = new Float32Array(cnt * 3), nor = new Float32Array(cnt * 3);
        const uv = new Float32Array(cnt * 2), tan = new Float32Array(cnt * 3), bin = new Float32Array(cnt * 3);
        const idx = [];
        const d = 1e-3;
        const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
        for (let i = 0; i <= NU; i++) {
          const f = Math.min(0.9985, Math.max(-0.9985, (i / NU) * 2 - 1));
          const fTrue = (i / NU) * 2 - 1;
          for (let j = 0; j <= NV; j++) {
            const th = (j / NV) * Math.PI * 2;
            const p = P(fTrue, th);
            const pT1 = P(f, th + d), pT0 = P(f, th - d);
            const pF1 = P(f + d, th), pF0 = P(f - d, th);
            const dT = [pT1[0] - pT0[0], pT1[1] - pT0[1], pT1[2] - pT0[2]];
            const dF = [pF1[0] - pF0[0], pF1[1] - pF0[1], pF1[2] - pF0[2]];
            let n = [dF[1] * dT[2] - dF[2] * dT[1], dF[2] * dT[0] - dF[0] * dT[2], dF[0] * dT[1] - dF[1] * dT[0]];
            const out = [0, p[1], p[2]];
            if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = [-n[0], -n[1], -n[2]];
            if (Math.hypot(n[0], n[1], n[2]) < 1e-9) n = [Math.sign(fTrue) || 1, 0, 0];
            n = norm(n);
            const t = norm(dT), b = norm(dF);
            const k = i * (NV + 1) + j;
            pos.set(p, k * 3); nor.set(n, k * 3); tan.set(t, k * 3); bin.set(b, k * 3);
            uv[k * 2] = (j / NV) * 0.0525;       // along the threads (wraps around the band)
            uv[k * 2 + 1] = i / NU;              // across the band, end to end
            if (i < NU && j < NV) {
              const a = k, b2 = k + 1, c = k + NV + 1, e = c + 1;
              idx.push(a, c, b2, b2, c, e);
            }
          }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        g.setAttribute('aTan', new THREE.BufferAttribute(tan, 3));
        g.setAttribute('aBin', new THREE.BufferAttribute(bin, 3));
        g.setIndex(idx);
        return g;
      }
      const knotMesh = new THREE.Mesh(buildKnotGeometry(), knotMaterial);
      knotMesh.position.set(0.004, ECY - 0.04, ET * 0.5 + 0.032 + 0.025 + 0.045);
      knotMesh.rotation.z = 0.045;
      knotMesh.castShadow = true;
      knotMesh.frustumCulled = false;
      scene.add(knotMesh);

      const hwEnv = EW * 0.5;
      const frontZ = ET * 0.5 + 0.032;
      const backZ = -(ET * 0.5 + 0.022);
      const knotY = ECY - 0.04;

      // ---- Tied-bow layout helpers ------------------------------------------
      // One continuous strip, in order:
      //   tail A (free end) -> loop A -> band round the envelope -> loop B -> tail B (free end)
      const BOW_Z = frontZ + 0.025;
      const KNOT_Z = BOW_Z + 0.045;
      const BOW_SEG = [0, 0.07, 0.22, 0.78, 0.93, 1.0];
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

      // Free tail: s = 0 at the cut tip, 1 where it disappears under the knot.
      function bowTail(s, side, pull = 0) {
        const A = side < 0;
        const rx = side * 0.035, ry = knotY - 0.12, rz = BOW_Z + 0.025;
        const tx = (A ? -0.52 : 0.40) * TAIL_LEN;
        const ty = knotY - (A ? 1.04 : 1.12) * TAIL_LEN;
        const tz = frontZ + 0.03;
        const sway = 0.07 * Math.sin(Math.PI * 1.7 * s + (A ? 0.2 : 1.3)) * (1 - 0.5 * s);
        // pulling the tails draws them outward, away from the knot
        const ext = 1 + 1.1 * pull;
        const x = rx + (tx + (rx - tx) * s + sway - rx) * ext;
        const y = ry + (ty + (ry - ty) * s - ry) * ext;
        const z = tz + (rz - tz) * sstep(0, 1, s) + 0.02 * Math.sin(Math.PI * s);
        // lazy half-twist along the tail + gathered pinch where it enters the knot
        const bump = Math.pow(Math.sin(Math.PI * clamp01((s - 0.10) / 0.56)), 2);
        const tw = (A ? 0.62 : -0.50) * bump + (A ? -0.55 : 0.55) * sstep(0.72, 1, s);   // gentle twist: never goes edge-on, so no dark sliver / odd shadow
        return { x, y, z, tw };
      }

      // Petal-shaped loop that leaves from, and returns to, the knot.
      function bowLoop(sp, side, k = 1) {
        const L = side < 0
          ? { lx: 0.92, ly: 0.30, ph: 0.20, zb: 0.090 }
          : { lx: 0.85, ly: 0.285, ph: 0.12, zb: 0.075 };
        const th = sp * Math.PI * 2;
        const w = (1 - Math.cos(th)) / 2;
        const X = L.lx * w * k * BOW_SCALE;
        const Y = (L.ly / 0.385) * w * Math.cos(th / 2) * k * BOW_SCALE;
        const c = Math.cos(L.ph), s = Math.sin(L.ph);
        const Xr = X * c - Y * s, Yr = X * s + Y * c;
        const x = side * Xr;
        const y = knotY + 0.01 + Yr;
        const z = KNOT_Z - 0.01 + (L.zb * w + 0.03 * Math.sin(th)) * k;
        const pw = 1 - sstep(0, 0.22, Math.min(sp, 1 - sp));
        const tw = side * (sp < 0.5 ? 1 : -1) * 0.9 * pw + 0.28 * Math.sin(th);
        return { x, y, z, tw };
      }

      // Band that hugs the envelope: front (left) -> round the edge -> back -> round the edge -> front (right).
      const BAND = (() => {
        const Wx = hwEnv + 0.04;
        const r = (frontZ - backZ) / 2;
        const zc = (frontZ + backZ) / 2;
        const straight = Wx - r;
        const arc = Math.PI * r;
        return { r, zc, straight, arc, total: 4 * straight + 2 * arc };
      })();
      function bowBand(sb) {
        const { r, zc, straight, arc, total } = BAND;
        const a = sb * total;
        let x, z;
        if (a < straight) {
          x = -a; z = frontZ + 0.02 * (1 - a / straight);
        } else if (a < straight + arc) {
          const ang = (a - straight) / r;
          x = -straight - r * Math.sin(ang); z = zc + r * Math.cos(ang);
        } else if (a < 3 * straight + arc) {
          x = -straight + (a - straight - arc); z = backZ;
        } else if (a < 3 * straight + 2 * arc) {
          const ang = Math.PI - (a - 3 * straight - arc) / r;
          x = straight + r * Math.sin(ang); z = zc + r * Math.cos(ang);
        } else {
          const a2 = a - (3 * straight + 2 * arc);
          x = straight - a2; z = frontZ + 0.02 * (a2 / straight);
        }
        return { x, y: knotY, z, tw: 0 };
      }

      function tiedNode(u, pull = 0) {
        const lk = 1 - sstep(0, 1, pull);   // loops get pulled smaller and smaller
        if (u <= BOW_SEG[1]) return bowTail(u / BOW_SEG[1], -1, pull);
        if (u < BOW_SEG[2]) return bowLoop((u - BOW_SEG[1]) / (BOW_SEG[2] - BOW_SEG[1]), -1, lk);
        if (u <= BOW_SEG[3]) return bowBand((u - BOW_SEG[2]) / (BOW_SEG[3] - BOW_SEG[2]));
        if (u < BOW_SEG[4]) return bowLoop(1 - (u - BOW_SEG[3]) / (BOW_SEG[4] - BOW_SEG[3]), 1, lk);
        return bowTail(1 - (u - BOW_SEG[4]) / (BOW_SEG[5] - BOW_SEG[4]), 1, pull);
      }

      class SinglePhysicalRibbon {
        constructor(sceneRef) {
          this.N = 201;
          this.S = 400;
          this.cols = 7;

          this.pos = new Float32Array(this.N * 3);
          this.vel = new Float32Array(this.N * 3);
          this.twist = new Float32Array(this.N);
          this.restLen = new Float32Array(this.N - 1);

          this.ctrlPoints = [];
          for (let i = 0; i < this.N; i++) this.ctrlPoints.push(new THREE.Vector3());
          this.curve = new THREE.CatmullRomCurve3(this.ctrlPoints, false, 'centripetal', 0.5);

          this.vertCount = this.S * this.cols;
          this.positions = new Float32Array(this.vertCount * 3);
          this.normals = new Float32Array(this.vertCount * 3);
          this.uvs = new Float32Array(this.vertCount * 2);
          this.tangents = new Float32Array(this.vertCount * 3);
          this.binormals = new Float32Array(this.vertCount * 3);

          const indices = [];
          for (let i = 0; i < this.S - 1; i++) {
            for (let c = 0; c < this.cols - 1; c++) {
              const a = i * this.cols + c;
              const b = a + 1;
              const d = (i + 1) * this.cols + c;
              const e = d + 1;
              indices.push(a, d, b, b, d, e);
            }
          }
          for (let i = 0; i < this.S; i++) {
            const u = i / (this.S - 1);
            for (let c = 0; c < this.cols; c++) {
              const idx = (i * this.cols + c) * 2;
              this.uvs[idx] = u;
              this.uvs[idx + 1] = c / (this.cols - 1);
            }
          }

          this.geometry = new THREE.BufferGeometry();
          this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
          this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.normals, 3));
          this.geometry.setAttribute('uv', new THREE.BufferAttribute(this.uvs, 2));
          this.geometry.setAttribute('aTan', new THREE.BufferAttribute(this.tangents, 3));
          this.geometry.setAttribute('aBin', new THREE.BufferAttribute(this.binormals, 3));
          this.geometry.setIndex(indices);

          this.mesh = new THREE.Mesh(this.geometry, silkMaterial);
          this.mesh.castShadow = true;
          this.mesh.receiveShadow = true;
          this.mesh.frustumCulled = false;
          sceneRef.add(this.mesh);

          this.untieProgress = 0.0;
          this.gravityScale = 0.0;
          this.physicsActive = false;
          this.reset();
        }

        smootherstep(t) {
          t = Math.max(0, Math.min(1, t));
          return t * t * t * (t * (t * 6 - 15) + 10);
        }

        evalNode(i, p) {
          const u = i / (this.N - 1);
          const pull = Math.max(0, Math.min(1, p / 0.5));
          const tn = tiedNode(u, pull);
          const ax = tn.x, ay = tn.y, az = tn.z, atw = tn.tw;

          const sc = (u - 0.5) * 2.0;
          const bx = sc * (hwEnv + 0.55);
          const by = knotY - Math.pow(Math.abs(sc), 1.8) * 0.22;
          const bz = frontZ + 0.05 + (1 - Math.abs(sc)) * 0.03;

          // ends get pulled straight first; the straightening travels in toward the knot
          const startAt = 0.12 + 0.30 * (1 - Math.abs(sc));
          const e = this.smootherstep((p - startAt) / 0.58);
          const midArc = Math.sin(e * Math.PI);
          const x = ax + (bx - ax) * e;
          const y = ay + (by - ay) * e - midArc * 0.08 * (1 - Math.abs(sc));
          const z = az + (bz - az) * e + midArc * 0.06;
          const tw = atw * (1 - e);

          return { x, y, z, tw };
        }

        applyMorph(p) {
          this.untieProgress = p;
          silkMaterial.uniforms.uTie.value = 1.0 - Math.min(1, Math.max(0, p));
          const kt = Math.min(1, Math.max(0, p / 0.38));
          const kScale = 1.0 - kt * kt * (3 - 2 * kt);
          knotMesh.visible = kScale > 0.01;
          knotMesh.scale.setScalar(Math.max(kScale, 0.001));
          for (let i = 0; i < this.N; i++) {
            const pt = this.evalNode(i, p);
            this.pos[i * 3] = pt.x;
            this.pos[i * 3 + 1] = pt.y;
            this.pos[i * 3 + 2] = pt.z;
            this.vel[i * 3] = 0;
            this.vel[i * 3 + 1] = 0;
            this.vel[i * 3 + 2] = 0;
            this.twist[i] = pt.tw;
          }
          this.updateGeometry();
        }

        handoffToPhysics() {
          for (let i = 0; i < this.N - 1; i++) {
            const dx = this.pos[(i + 1) * 3] - this.pos[i * 3];
            const dy = this.pos[(i + 1) * 3 + 1] - this.pos[i * 3 + 1];
            const dz = this.pos[(i + 1) * 3 + 2] - this.pos[i * 3 + 2];
            this.restLen[i] = Math.max(0.03, Math.hypot(dx, dy, dz));
          }
          for (let i = 0; i < this.N; i++) {
            const u = i / (this.N - 1);
            const c = 1.0 - Math.abs(u - 0.5) * 2.0;          // 1 at the middle, 0 at the free ends
            this.vel[i * 3 + 1] = -(0.25 + physicsConfig.dropKick * c * c);       // the heavy middle gets going first
            this.vel[i * 3 + 2] = 0.20 * c;
          }
          this.gravityScale = 1.0;
          this.physicsActive = true;
        }

        reset() {
          this.physicsActive = false;
          this.untieProgress = 0.0;
          this.gravityScale = 0.0;
          this.applyMorph(0.0);
        }

        step(dt) {
          if (!this.physicsActive) return;

          const substeps = 6;
          const subDt = dt / substeps;
          const grav = physicsConfig.gravity * physicsConfig.fallBoost * this.gravityScale;
          const damp = Math.pow(physicsConfig.damping, 1 / substeps);
          const fric = Math.max(0.1, 1.0 - physicsConfig.friction * 0.25);

          const hw = EW * 0.5 + 0.03;
          const topY = ECY + EH * 0.5 + 0.02;
          const botY = ECY - EH * 0.5 - 0.02;
          const fZ = ET * 0.5 + 0.035;
          const bZ = -(ET * 0.5 + 0.022);
          const floorY = ECY - EH * 0.5 - 0.56;

          for (let s = 0; s < substeps; s++) {
            for (let i = 0; i < this.N; i++) {
              const idx = i * 3;
              let vx = this.vel[idx] * damp;
              const cw = 1.0 - Math.abs(i / (this.N - 1) - 0.5) * 2.0;
              const gw = 0.55 + physicsConfig.centerHeaviness * Math.pow(Math.max(cw, 0), 1.3);
              let vy = (this.vel[idx + 1] - grav * gw * subDt) * damp;
              let vz = this.vel[idx + 2] * damp;

              if (this.pos[idx + 1] > botY && this.pos[idx + 2] < fZ + 0.16) {
                vz += 1.2 * this.gravityScale * subDt;
              }

              const maxV = physicsConfig.maxSpeed * physicsConfig.pullMultiplier;
              const spd = Math.hypot(vx, vy, vz);
              if (spd > maxV) {
                const sc = maxV / spd;
                vx *= sc; vy *= sc; vz *= sc;
              }

              this.vel[idx] = vx; this.vel[idx + 1] = vy; this.vel[idx + 2] = vz;
              this.pos[idx] += vx * subDt;
              this.pos[idx + 1] += vy * subDt;
              this.pos[idx + 2] += vz * subDt;
              this.twist[i] *= 0.985;
            }

            const prevX = new Float32Array(this.N);
            const prevY = new Float32Array(this.N);
            const prevZ = new Float32Array(this.N);
            for (let i = 0; i < this.N; i++) {
              prevX[i] = this.pos[i * 3]; prevY[i] = this.pos[i * 3 + 1]; prevZ[i] = this.pos[i * 3 + 2];
            }

            for (let iter = 0; iter < 5; iter++) {
              for (let i = 0; i < this.N - 1; i++) {
                const i1 = i * 3, i2 = (i + 1) * 3;
                const dx = this.pos[i2] - this.pos[i1];
                const dy = this.pos[i2 + 1] - this.pos[i1 + 1];
                const dz = this.pos[i2 + 2] - this.pos[i1 + 2];
                const dist = Math.hypot(dx, dy, dz) || 1e-6;
                const corr = ((dist - this.restLen[i]) / dist) * 0.45;
                this.pos[i1] += dx * corr; this.pos[i1 + 1] += dy * corr; this.pos[i1 + 2] += dz * corr;
                this.pos[i2] -= dx * corr; this.pos[i2 + 1] -= dy * corr; this.pos[i2 + 2] -= dz * corr;
              }

              const bendK = physicsConfig.bendStiffness * 0.28;
              for (let i = 0; i < this.N - 2; i++) {
                const i1 = i * 3, i2 = (i + 2) * 3;
                const dx = this.pos[i2] - this.pos[i1];
                const dy = this.pos[i2 + 1] - this.pos[i1 + 1];
                const dz = this.pos[i2 + 2] - this.pos[i1 + 2];
                const dist = Math.hypot(dx, dy, dz) || 1e-6;
                const minDist = (this.restLen[i] + this.restLen[i + 1]) * 0.90;
                if (dist < minDist) {
                  const corr = ((dist - minDist) / dist) * bendK;
                  this.pos[i1] += dx * corr * 0.5; this.pos[i1 + 1] += dy * corr * 0.5; this.pos[i1 + 2] += dz * corr * 0.5;
                  this.pos[i2] -= dx * corr * 0.5; this.pos[i2 + 1] -= dy * corr * 0.5; this.pos[i2 + 2] -= dz * corr * 0.5;
                }
              }
            }

            for (let i = 0; i < this.N; i++) {
              const idx = i * 3;
              let x = this.pos[idx], y = this.pos[idx + 1], z = this.pos[idx + 2];
              let hit = false;
              if (x > -hw && x < hw && y > botY && y < topY && z < fZ && z > bZ) {
                z = fZ;
                hit = true;
              }
              if (y < floorY) {
                y = floorY;
                hit = true;
              }
              this.pos[idx] = x; this.pos[idx + 1] = y; this.pos[idx + 2] = z;

              let nvx = this.vel[idx] + (x - prevX[i]) / subDt * 0.45;
              let nvy = this.vel[idx + 1] + (y - prevY[i]) / subDt * 0.45;
              let nvz = this.vel[idx + 2] + (z - prevZ[i]) / subDt * 0.45;
              if (hit) { nvx *= fric; nvy *= 0.3; nvz *= fric; }
              this.vel[idx] = nvx; this.vel[idx + 1] = nvy; this.vel[idx + 2] = nvz;
            }
          }

          this.updateGeometry();
        }

        updateGeometry() {
          for (let i = 0; i < this.N; i++) {
            this.ctrlPoints[i].set(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]);
          }

          const samplePt = new THREE.Vector3();
          const sampleTan = new THREE.Vector3();
          let prevBx = 0, prevBy = -1, prevBz = 0;

          // arc length of every row, so the cut ends can be shaped in world units
          if (!this._cum) { this._cum = new Float32Array(this.S); this._tmp = new THREE.Vector3(); }
          const cum = this._cum, tmp = this._tmp;
          this.curve.getPoint(0, tmp);
          let lpx = tmp.x, lpy = tmp.y, lpz = tmp.z;
          cum[0] = 0;
          for (let s = 1; s < this.S; s++) {
            this.curve.getPoint(s / (this.S - 1), tmp);
            cum[s] = cum[s - 1] + Math.hypot(tmp.x - lpx, tmp.y - lpy, tmp.z - lpz);
            lpx = tmp.x; lpy = tmp.y; lpz = tmp.z;
          }
          const totalLen = cum[this.S - 1];
          const NOTCH = 1.13 * HALF_W_RIBBON, TAPER = NOTCH * 1.7;

          for (let s = 0; s < this.S; s++) {
            const u = s / (this.S - 1);
            this.curve.getPoint(u, samplePt);
            this.curve.getTangent(u, sampleTan);
            const dStart = cum[s], dEnd = totalLen - cum[s];

            const tx = sampleTan.x, ty = sampleTan.y, tz = sampleTan.z;
            let dNx = samplePt.x * 0.45;
            let dNy = 0;
            let dNz = samplePt.z + 0.75;
            const dLen = Math.hypot(dNx, dNy, dNz) || 1;
            dNx /= dLen; dNz /= dLen;

            let bx = ty * dNz - tz * dNy;
            let by = tz * dNx - tx * dNz;
            let bz = tx * dNy - ty * dNx;
            let bLen = Math.hypot(bx, by, bz);

            if (bLen < 0.08) {
              bx = prevBx; by = prevBy; bz = prevBz;
              bLen = Math.hypot(bx, by, bz) || 1;
            }
            bx /= bLen; by /= bLen; bz /= bLen;
            if (bx * prevBx + by * prevBy + bz * prevBz < 0) {
              bx = -bx; by = -by; bz = -bz;
            }
            prevBx = bx; prevBy = by; prevBz = bz;

            let nx = by * tz - bz * ty;
            let ny = bz * tx - bx * tz;
            let nz = bx * ty - by * tx;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            nx /= nLen; ny /= nLen; nz /= nLen;

            const fIdx = u * (this.N - 1);
            const i0 = Math.floor(fIdx);
            const i1 = Math.min(this.N - 1, i0 + 1);
            const frac = fIdx - i0;
            const tw = this.twist[i0] * (1 - frac) + this.twist[i1] * frac;
            if (tw !== 0) {
              const cA = Math.cos(tw), sA = Math.sin(tw);
              const rBx = bx * cA + nx * sA, rBy = by * cA + ny * sA, rBz = bz * cA + nz * sA;
              const rNx = nx * cA - bx * sA, rNy = ny * cA - by * sA, rNz = nz * cA - bz * sA;
              bx = rBx; by = rBy; bz = rBz;
              nx = rNx; ny = rNy; nz = rNz;
            }

            const halfW = HALF_W_RIBBON;

            const baseV = s * this.cols * 3;
            for (let c = 0; c < this.cols; c++) {
              const fracC = (c / (this.cols - 1)) * 2 - 1;
              const camber = (1 - fracC * fracC) * 0.011;
              const vi = baseV + c * 3;
              // swallow-tail cut at both free ends (slightly different slant on each end)
              const fa = 1 - Math.abs(fracC);
              let shift = 0;
              if (dStart < TAPER) shift = NOTCH * fa * (1 - dStart / TAPER) + 0.012 * fracC * (1 - dStart / TAPER);
              else if (dEnd < TAPER) shift = -(NOTCH * fa * (1 - dEnd / TAPER)) + 0.010 * fracC * (1 - dEnd / TAPER);
              this.positions[vi]     = samplePt.x + bx * (halfW * fracC) + nx * camber + tx * shift;
              this.positions[vi + 1] = samplePt.y + by * (halfW * fracC) + ny * camber + ty * shift;
              this.positions[vi + 2] = samplePt.z + bz * (halfW * fracC) + nz * camber + tz * shift;

              const edgeTilt = fracC * 0.24;
              const cNx = nx + bx * edgeTilt, cNy = ny + by * edgeTilt, cNz = nz + bz * edgeTilt;
              const cLen = Math.hypot(cNx, cNy, cNz) || 1;
              this.normals[vi] = cNx / cLen;
              this.normals[vi + 1] = cNy / cLen;
              this.normals[vi + 2] = cNz / cLen;

              this.tangents[vi]     = tx;
              this.tangents[vi + 1] = ty;
              this.tangents[vi + 2] = tz;
              this.binormals[vi]     = bx;
              this.binormals[vi + 1] = by;
              this.binormals[vi + 2] = bz;
            }
          }

          this.geometry.attributes.position.needsUpdate = true;
          this.geometry.attributes.normal.needsUpdate = true;
          this.geometry.attributes.aTan.needsUpdate = true;
          this.geometry.attributes.aBin.needsUpdate = true;
          this.geometry.computeBoundingSphere();
        }
      }

      const ribbonSys = new SinglePhysicalRibbon(scene);

  // ==========================================================================
  //  ANIMATION ORCHESTRATION
  // ==========================================================================
  let animState = 'rest';
  let activeTimeline = null;
  const emit = (stage) => { if (live.onStage) live.onStage(stage); };

  function triggerUnwrap() {
    if (animState !== 'rest') return;
    animState = 'unwrapping';
    const durScale = (live.reducedMotion ? 0.55 : 1.0) / physicsConfig.pullMultiplier;
    const morphProxy = { t: 0 };

    if (activeTimeline) activeTimeline.kill();
    activeTimeline = gsap.timeline({
      onComplete: () => {
        animState = 'open';
        emit('open');
        if (live.onOpen) live.onOpen();
      },
    });

    emit('untying');
    activeTimeline.to(morphProxy, {
      t: 1.0,
      duration: 1.15 * durScale,
      ease: 'power1.in',   // keeps speeding up, so there is no slow-down before the drop
      onUpdate: () => ribbonSys.applyMorph(morphProxy.t),
      onComplete: () => {
        // hand over to gravity on the very same frame the straightening ends
        ribbonSys.applyMorph(1.0);
        emit('falling');
        ribbonSys.handoffToPhysics();
      },
    }, 0);

    activeTimeline.call(() => emit('opening'), null, 1.45 * durScale);
    activeTimeline.to(flapPivot.rotation, { x: -Math.PI * 0.90, duration: 0.90 * durScale, ease: 'power3.inOut' }, 1.45 * durScale);
    activeTimeline.to(cardMesh.position, { y: EH * 0.72, z: ET * 0.35, duration: 0.95 * durScale, ease: 'power2.out' }, 1.80 * durScale);
  }

  function replayAll() {
    if (activeTimeline) { activeTimeline.kill(); activeTimeline = null; }
    animState = 'rest';
    flapPivot.rotation.set(0, 0, 0);
    cardMesh.position.set(0, 0, 0);
    ribbonSys.reset();
    emit('rest');
  }

  // ==========================================================================
  //  POINTER / TOUCH
  // ==========================================================================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isPointerDown = false;
  let startPointer = { x: 0, y: 0 };
  const dom = renderer.domElement;

  function hitTest(e) {
    const rect = dom.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects([ribbonSys.mesh, bodyMesh, flapMesh], false).length > 0;
  }
  const onMove = (e) => {
    if (!live.interactive || animState !== 'rest') { mount.style.cursor = 'default'; return; }
    const hit = hitTest(e);
    mount.style.cursor = isPointerDown ? 'grabbing' : hit ? 'grab' : 'default';
    if (isPointerDown && Math.hypot(e.clientX - startPointer.x, e.clientY - startPointer.y) > 12) {
      isPointerDown = false;
      mount.style.cursor = 'default';
      triggerUnwrap();
    }
  };
  const onDown = (e) => {
    if (!live.interactive || animState !== 'rest') return;
    if (hitTest(e)) { isPointerDown = true; startPointer = { x: e.clientX, y: e.clientY }; }
  };
  const onUp = () => {
    if (isPointerDown) {
      isPointerDown = false;
      mount.style.cursor = 'default';
      if (animState === 'rest') triggerUnwrap();
    }
  };
  dom.addEventListener('pointermove', onMove);
  dom.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);

  // ==========================================================================
  //  RESIZE + RENDER LOOP
  // ==========================================================================
  const onResize = () => {
    const { w, h } = size();
    renderer.setSize(w, h);
    updateCamera();
  };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  if (ro) ro.observe(mount); else window.addEventListener('resize', onResize);

  let raf = 0;
  let lastTime = performance.now();
  function animate(now) {
    raf = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    ribbonSys.step(dt);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(animate);

  // ==========================================================================
  //  CONTROLLER
  // ==========================================================================
  function setAppearance({ preset, finish, textureStrength }) {
    const p = resolvePreset(preset);
    silkMaterial.uniforms.uBaseColor.value.set(p.base);
    silkMaterial.uniforms.uShadowColor.value.set(p.shadow);
    silkMaterial.uniforms.uSheenColor.value.set(p.sheen);
    silkMaterial.uniforms.uGrosgrain.value = finish === 'grosgrain' ? 1 : 0;
    silkMaterial.uniforms.uTexStrength.value = textureStrength;
  }

  function dispose() {
    cancelAnimationFrame(raf);
    if (activeTimeline) activeTimeline.kill();
    dom.removeEventListener('pointermove', onMove);
    dom.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    if (ro) ro.disconnect(); else window.removeEventListener('resize', onResize);
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    silkMaterial.uniforms.uWeave.value.dispose();
    owned.forEach((t) => t.dispose());
    renderer.dispose();
    if (dom.parentNode === mount) mount.removeChild(dom);
    mount.style.cursor = '';
  }

  return {
    untie: triggerUnwrap,
    replay: replayAll,
    getStage: () => animState,
    setAppearance,
    dispose,
  };
}

// ============================================================================
//  REACT COMPONENT
// ============================================================================

const RibbonEnvelope = forwardRef(function RibbonEnvelope(
  {
    envelope,
    ribbon,
    physics,
    assets,
    cameraDistance = 1,
    interactive = true,
    autoUntieDelay = null,
    reducedMotion,
    onStageChange,
    onOpen,
    className,
    style,
  },
  ref
) {
  const mountRef = useRef(null);
  const ctrlRef = useRef(null);

  // ---- resolve + clamp every prop -------------------------------------------
  const env = {
    width: num('envelope', 'width', envelope && envelope.width),
    height: num('envelope', 'height', envelope && envelope.height),
    thickness: num('envelope', 'thickness', envelope && envelope.thickness),
    centerY: num('envelope', 'centerY', envelope && envelope.centerY),
  };
  const rb = {
    preset: (ribbon && ribbon.preset) || RIBBON_DEFAULTS.ribbon.preset,
    finish: ribbon && ribbon.finish === 'grosgrain' ? 'grosgrain' : 'satin',
    textureStrength: num('ribbon', 'textureStrength', ribbon && ribbon.textureStrength),
    width: num('ribbon', 'width', ribbon && ribbon.width),
    bowScale: num('ribbon', 'bowScale', ribbon && ribbon.bowScale),
    tailLength: num('ribbon', 'tailLength', ribbon && ribbon.tailLength),
  };
  const ph = {};
  Object.keys(RIBBON_PARAM_GUIDE.physics).forEach((k) => { ph[k] = num('physics', k, physics && physics[k]); });
  const camDist = clamp(typeof cameraDistance === 'number' ? cameraDistance : 1, 0.6, 2);
  const prefersReduced = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  const reduced = reducedMotion !== undefined ? !!reducedMotion : prefersReduced;

  // ---- live values read by the scene every frame ----------------------------
  const liveRef = useRef(null);
  if (!liveRef.current) liveRef.current = { physics: {} };
  const live = liveRef.current;
  Object.assign(live.physics, ph, { pullMultiplier: ph.pullSpeed });
  live.preset = rb.preset;
  live.interactive = interactive;
  live.reducedMotion = reduced;
  live.onStage = onStageChange;
  live.onOpen = onOpen;

  const presetKey = JSON.stringify(rb.preset);

  // ---- (re)build the scene when something structural changes -----------------
  const buildKey = JSON.stringify([env, rb.width, rb.bowScale, rb.tailLength, camDist]);
  const a = assets || {};
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const ctrl = createRibbonEnvelopeScene(mount, {
      envelope: env,
      ribbonWidth: rb.width,
      bowScale: rb.bowScale,
      tailLength: rb.tailLength,
      cameraDistance: camDist,
      assets: a,
    }, live);
    ctrl.setAppearance({ preset: live.preset, finish: rb.finish, textureStrength: rb.textureStrength });
    ctrlRef.current = ctrl;
    let timer;
    if (autoUntieDelay !== null && autoUntieDelay !== undefined) timer = setTimeout(() => ctrl.untie(), autoUntieDelay);
    if (live.onStage) live.onStage('rest');
    return () => {
      clearTimeout(timer);
      ctrl.dispose();
      ctrlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildKey, a.body, a.flap, a.card]);

  // ---- live appearance changes (no rebuild) ---------------------------------
  useEffect(() => {
    if (ctrlRef.current) ctrlRef.current.setAppearance({ preset: rb.preset, finish: rb.finish, textureStrength: rb.textureStrength });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetKey, rb.finish, rb.textureStrength]);

  useImperativeHandle(ref, () => ({
    untie: () => ctrlRef.current && ctrlRef.current.untie(),
    replay: () => ctrlRef.current && ctrlRef.current.replay(),
    getStage: () => (ctrlRef.current ? ctrlRef.current.getStage() : 'rest'),
  }), []);

  return (
    <div
      ref={mountRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', touchAction: 'manipulation', userSelect: 'none', ...style }}
      aria-label="Interactive 3D invitation envelope with a ribbon bow"
    />
  );
});

export default RibbonEnvelope;
