/**
 * ============================================================================
 *  WaxSealEnvelope.jsx  —  a wax-sealed invitation envelope you can crack open
 * ============================================================================
 *
 *  An envelope closed with a realistic wax seal. Tap (or drag across) the envelope
 *  and the seal is removed, then the flap swings open and the card slides out.
 *  Two ways the seal can go (seal.openStyle):
 *     'dust'   (default)  DISINTEGRATE — the wax crumbles to ash from one side, edge
 *                         turning dark, while thousands of particles of its own
 *                         colour swirl off in the wind and fade, like a snap.
 *     'crack'             it presses, cracks along jagged lines and the chunks
 *                         fall away with gravity.
 *
 *  FOUR SEAL TYPES — each has its OWN colour list and its OWN emblem list:
 *     classic    round seal with a stamped double ring
 *     heart      heart-shaped seal
 *     butterfly  butterfly-shaped seal (two wing pairs and a notch between them)
 *     lotus      round seal with scalloped lotus petals around the rim
 *
 *  ----------------------------------------------------------------------------
 *  1. INSTALL
 *  ----------------------------------------------------------------------------
 *      npm i three gsap
 *
 *  Tested on three r128 – r160, gsap 3.12. (From three r165 on the lights are
 *  physically based and the scene looks darker — pin three <= 0.160 for the
 *  exact feel of the original demo.)
 *
 *  ----------------------------------------------------------------------------
 *  2. QUICK START
 *  ----------------------------------------------------------------------------
 *      import WaxSealEnvelope, { SealPicker } from './WaxSealEnvelope';
 *
 *      function Invite() {
 *        const [seal, setSeal] = useState({ type: 'heart', color: 'Rose pink', emblem: 'heart' });
 *        return (
 *          <>
 *            <div style={{ width: '100%', height: '80vh' }}>   // the component fills its parent
 *              <WaxSealEnvelope seal={seal} />
 *            </div>
 *            <SealPicker value={seal} onChange={setSeal} />    // optional ready-made chooser
 *          </>
 *        );
 *      }
 *
 *  ----------------------------------------------------------------------------
 *  3. CHOOSING THE SEAL  (type -> colour -> emblem)
 *  ----------------------------------------------------------------------------
 *   seal.type     'classic' | 'heart' | 'butterfly' | 'lotus'
 *   seal.color    a NAME from that type's list (see SEAL_TYPES[type].colors),
 *                 an index, any hex string ('#2a6f6f'), or { base, shade, metal }
 *   seal.emblem   an id from that type's list (SEAL_TYPES[type].emblems), 'none',
 *                 or { image: url | <img> | <canvas> }  -> any picture, pressed in as a silhouette
 *   seal.monogram 1–3 characters, used when emblem is 'monogram' (e.g. 'A&B')
 *
 *   Colours  classic  : Burgundy, Royal red, Navy, Forest, Antique gold, Midnight, Ivory
 *            heart    : Rose pink, Crimson, Blush, Plum, Coral, Rose gold
 *            butterfly: Lavender, Teal, Sky blue, Peach, Emerald, Sunset
 *            lotus    : Lotus pink, Pearl white, Saffron, Jade, Indigo, Magenta
 *   Emblems  classic  : monogram, crown, laurel, star, sun, rings
 *            heart    : heart, rings, flower, monogram, infinity, star
 *            butterfly: flower, leaf, star, monogram, moon, sparkle
 *            lotus    : lotus, mandala, sun, moon, monogram, star
 *
 *  Switching type / colour / emblem rebuilds only the seal (not the envelope)
 *  and is instant, so it is safe to drive from a picker.
 *
 *  ----------------------------------------------------------------------------
 *  4. USING YOUR OWN ENVELOPE
 *  ----------------------------------------------------------------------------
 *      <WaxSealEnvelope
 *        envelope={{ width: 4.2, height: 2.85 }}
 *        assets={{ body: '/img/paper.jpg', flap: '/img/flap.png', card: '/img/invite.png' }}
 *        seal={{ type: 'lotus', color: 'Pearl white', emblem: 'lotus' }}
 *      />
 *   assets.*  URL | <canvas>/<img> | THREE.Texture | (THREE) => THREE.Texture.
 *             Leave one out and the built-in sample artwork is used.
 *             Memoise the object (useMemo): changing it rebuilds the scene.
 *   body : wraps every face of the envelope box.
 *   flap : stretched over the flap (left→right = envelope width, top→bottom = the
 *          flap height, about 56 % of the envelope height).
 *   card : front face of the card, aspect ≈ 0.88·W : 0.86·H (≈ 1024×700 default).
 *   The seal is sized for the default 4.2 × 2.85 envelope; for a bigger / smaller
 *   envelope scale seal.size with it (size ≈ 0.36 × (envelope.width / 4.2)).
 *
 *  ----------------------------------------------------------------------------
 *  5. PROPS
 *  ----------------------------------------------------------------------------
 *   seal            { type, color, emblem, monogram, size, tilt, offset, gloss,
 *                     relief, seed, emblemScale, openStyle, dustCount, dustDuration,
 *                     dustDrift, pieces, breakGravity, breakKick, breakSpeed }
 *                     (everything LIVE; see section 6)
 *   envelope        { width, height, thickness, centerY }  (rebuilds the scene)
 *   assets          { body, flap, card }                   (rebuilds the scene)
 *   cameraDistance  1 = default framing                    (rebuilds the scene)
 *   interactive     bool, default true: tap / drag the envelope to open
 *   autoOpenDelay   ms or null: open automatically after mount
 *   reducedMotion   bool; default follows the OS "reduce motion" setting
 *   onStageChange   (stage) => void   'rest' | 'disintegrating' (dust) | 'cracking' + 'falling' (crack)
 *                                     | 'opening' | 'open'
 *   onOpen          () => void        fired when the card is fully out
 *   className, style
 *
 *   Ref API:   const ref = useRef();  <WaxSealEnvelope ref={ref} />
 *              ref.current.open();  ref.current.replay();  ref.current.getStage();
 *
 *   <SealPicker value onChange />   a ready-made chooser (type tabs, colour
 *   swatches, emblem chips, monogram box). It is deliberately plain — build your
 *   own from SEAL_TYPES / EMBLEM_LABELS if you want it to match your design.
 *
 *  ----------------------------------------------------------------------------
 *  6. WHAT EACH VARIABLE DOES  (full table: SEAL_GUIDE, exported below)
 *  ----------------------------------------------------------------------------
 *  Values outside the HARD range are clamped. Stay in the SWEET range for the
 *  look of the original demo.
 *
 *   size           0.26 – 0.52 (sweet 0.32 – 0.42, default 0.36)  seal radius
 *   tilt          -0.30 – 0.30 rad (sweet ±0.12, default 0.06)    how crooked it was pressed
 *   offset        [x -0.5..0.5, y -0.25..0.35] default [0, 0.03]  where it sits on the flap tip
 *   gloss          0.12 – 0.75 (sweet 0.2 – 0.45, default 0.30)   roughness: LOW = shiny wet wax,
 *                                                                  HIGH = dry matte wax
 *   relief         0.5 – 5 (sweet 1.2 – 3, default 2)             depth of the pressed emblem / rings
 *   seed           1 – 9999 (default 5)                           changes the melted-edge shape,
 *                                                                  mottling and crack pattern
 *   openStyle      'dust' (default) | 'crack'                     how the seal is removed
 *
 *   — only for openStyle 'dust' (disintegration) —
 *   dustCount      1500 – 9000 (sweet 3000 – 6500, default 5200)  number of ash particles.
 *                                                                  Lower it (≈2500) for weak phones
 *   dustDuration   0.8 – 3.0 s (sweet 1.2 – 2.2, default 1.6)     how long the crumbling front takes
 *                                                                  to cross the seal
 *   dustDrift      0.4 – 2.0 (sweet 0.8 – 1.4, default 1)         how far the particles are blown
 *                                                                  (up and to the right, toward you)
 *
 *   — only for openStyle 'crack' —
 *   pieces         2 – 5 (default 3, heart looks best with 2)     chunks it breaks into
 *   breakGravity   4 – 16 (sweet 7 – 12, default 9)               how fast the chunks fall
 *   breakKick      0 – 2 (sweet 0.7 – 1.4, default 1)             how hard the chunks pop outward
 *   (both styles)
 *   breakSpeed     0.6 – 1.6 (sweet 0.8 – 1.3, default 1)         speed of the whole opening sequence
 *   emblemScale    0.15 – 0.8 (default depends on type)           size of the emblem
 *
 *  ----------------------------------------------------------------------------
 *  7. HOW IT WORKS (so you can tune with confidence)
 *  ----------------------------------------------------------------------------
 *   • Each seal is a polar height-field mesh: a stamped rim and field, plus an
 *     irregular skirt of melted wax around it. The emblem is pressed in with a
 *     bump map generated on the fly, with crevice shading baked into the colour map.
 *   • It sits on the flap tip and follows the small step between flap and body.
 *   • 'crack': it splits along jagged radial cracks into separate chunks (each
 *     with broken inner walls) that are simulated with gravity and tumbling.
 *   • 'dust': one dissolve field (a sweeping front broken up by chunky noise) is
 *     evaluated in the shader to erase the wax — with a dark ash rim at the edge —
 *     and, with the identical formula, to time every particle, so each grain
 *     leaves exactly where the wax disappears. Particles are sampled from the
 *     seal's real surface and take its colour, then fade to grey ash while
 *     drifting and swirling on the GPU (no per-frame JS cost).
 * ============================================================================
 */

import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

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
//  GUIDE: defaults, hard limits and meaning of every variable
// ============================================================================
export const SEAL_GUIDE = {
  size:         { default: 0.36, min: 0.26, max: 0.52, sweet: [0.32, 0.42], what: 'Seal radius in scene units (the envelope is 4.2 wide by default).' },
  tilt:         { default: 0.06, min: -0.30, max: 0.30, sweet: [-0.12, 0.12], what: 'Rotation in radians; a tiny tilt looks hand-pressed.' },
  gloss:        { default: 0.30, min: 0.12, max: 0.75, sweet: [0.20, 0.45], what: 'Surface roughness. Low = shiny wet wax, high = dry matte wax.' },
  relief:       { default: 2.0,  min: 0.5,  max: 5,    sweet: [1.2, 3],     what: 'Depth of the pressed emblem and rings (bump strength).' },
  seed:         { default: 5,    min: 1,    max: 9999, what: 'Changes the melted edge, the mottling and the crack pattern.' },
  dustCount:    { default: 5200, min: 1500, max: 9000, sweet: [3000, 6500], what: 'Number of ash particles in the disintegration (openStyle "dust").' },
  dustDuration: { default: 1.6,  min: 0.8,  max: 3.0,  sweet: [1.2, 2.2],   what: 'Seconds the crumbling front takes to cross the seal (openStyle "dust").' },
  dustDrift:    { default: 1,    min: 0.4,  max: 2.0,  sweet: [0.8, 1.4],   what: 'How far the particles are blown away (openStyle "dust").' },
  pieces:       { default: 3,    min: 2,    max: 5,    what: 'How many chunks the seal breaks into (openStyle "crack").' },
  breakGravity: { default: 9,    min: 4,    max: 16,   sweet: [7, 12],      what: 'Gravity on the falling chunks.' },
  breakKick:    { default: 1,    min: 0,    max: 2,    sweet: [0.7, 1.4],   what: 'How hard the chunks pop outward and toward you at the moment of cracking.' },
  breakSpeed:   { default: 1,    min: 0.6,  max: 1.6,  sweet: [0.8, 1.3],   what: 'Speed of the whole opening sequence (crack, flap, card).' },
  emblemScale:  { default: null, min: 0.15, max: 0.8,  what: 'Emblem size in seal units. Default depends on the seal type.' },
};

export const SEAL_ENVELOPE_GUIDE = {
  width:     { default: 4.2,  min: 2,    max: 8   },
  height:    { default: 2.85, min: 1.5,  max: 6   },
  thickness: { default: 0.16, min: 0.06, max: 0.4 },
  centerY:   { default: 0.24, min: -1,   max: 1   },
};

/** ready-made looks */
export const SEAL_PRESETS = {
  weddingBurgundy: { type: 'classic',   color: 'Burgundy',   emblem: 'monogram', monogram: 'A&B' },
  royalCrown:      { type: 'classic',   color: 'Antique gold', emblem: 'crown' },
  loveRose:        { type: 'heart',     color: 'Rose pink',  emblem: 'heart', pieces: 2 },
  springButterfly: { type: 'butterfly', color: 'Lavender',   emblem: 'flower' },
  lotusPearl:      { type: 'lotus',     color: 'Pearl white', emblem: 'lotus' },
  lotusSaffron:    { type: 'lotus',     color: 'Saffron',    emblem: 'mandala' },
};

function resolveSeal(seal) {
  const s = seal || {};
  const type = SEAL_TYPES[s.type] ? s.type : 'classic';
  const spec = SEAL_TYPES[type];
  const g = SEAL_GUIDE;
  const num = (k) => clamp(typeof s[k] === 'number' && isFinite(s[k]) ? s[k] : g[k].default, g[k].min, g[k].max);
  const off = Array.isArray(s.offset) ? s.offset : [0, 0.03];
  return {
    type,
    color: s.color === undefined ? 0 : s.color,
    emblem: s.emblem === undefined ? spec.defaultEmblem : s.emblem,
    monogram: s.monogram === undefined ? 'AB' : String(s.monogram),
    size: num('size'), tilt: num('tilt'), gloss: num('gloss'), relief: num('relief'),
    seed: Math.round(num('seed')),
    openStyle: s.openStyle === 'crack' ? 'crack' : 'dust',
    dustCount: Math.round(num('dustCount')), dustDuration: num('dustDuration'), dustDrift: num('dustDrift'),
    pieces: Math.round(typeof s.pieces === 'number' ? clamp(s.pieces, 2, 5) : (type === 'heart' ? 2 : 3)),
    breakGravity: num('breakGravity'), breakKick: num('breakKick'), breakSpeed: num('breakSpeed'),
    emblemScale: typeof s.emblemScale === 'number' ? clamp(s.emblemScale, g.emblemScale.min, g.emblemScale.max) : undefined,
    offset: [clamp(+off[0] || 0, -0.5, 0.5), clamp(+off[1] === +off[1] ? +off[1] : 0.03, -0.25, 0.35)],
  };
}

// ============================================================================
//  PROCEDURAL SAMPLE ARTWORK (used when no asset is supplied)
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

// ============================================================================
//  SEAL GEOMETRY + TEXTURE GENERATION (pure functions, no three.js)
// ============================================================================
// ============================================================================
//  SEAL DATA: the four seal types, their own colour lists and emblem lists
// ============================================================================

/** Display names for every emblem id. */
const EMBLEM_LABELS = {
  monogram: 'Monogram', crown: 'Crown', laurel: 'Laurel wreath', star: 'Star', sun: 'Sun',
  rings: 'Wedding rings', heart: 'Heart', flower: 'Flower', infinity: 'Infinity', leaf: 'Leaf',
  moon: 'Moon', sparkle: 'Sparkle', lotus: 'Lotus', mandala: 'Mandala', none: 'Plain',
};

/**
 * Each seal type has its OWN colour list and emblem list.
 *   base  = main wax colour            shade = deep tone used in the crevices
 *   metal = 0..1 metallic look (gold / rose-gold waxes)
 *   emblemScale / emblemCenter = size and offset of the emblem inside the seal
 *   ornaments = thin raised rings stamped inside the rim (scale of the outline, width)
 *   skirt = how far the melted wax flows out beyond the stamped rim
 */
const SEAL_TYPES = {
  classic: {
    label: 'Classic round',
    colors: [
      { name: 'Burgundy',     base: '#8e1b2c', shade: '#430911' },
      { name: 'Royal red',    base: '#b3202a', shade: '#580b11' },
      { name: 'Navy',         base: '#24427a', shade: '#0d1d40' },
      { name: 'Forest',       base: '#26603f', shade: '#0e2d1c' },
      { name: 'Antique gold', base: '#c9a24a', shade: '#725318', metal: 0.4 },
      { name: 'Midnight',     base: '#262425', shade: '#0a0909' },
      { name: 'Ivory',        base: '#e9dfc6', shade: '#9d8f6c' },
    ],
    emblems: ['monogram', 'crown', 'laurel', 'star', 'sun', 'rings'],
    defaultEmblem: 'monogram', emblemScale: 0.58, emblemCenter: [0, 0],
    ornaments: [{ scale: 0.80, width: 0.034 }, { scale: 0.73, width: 0.012 }], skirt: 0.075,
  },
  heart: {
    label: 'Heart',
    colors: [
      { name: 'Rose pink',  base: '#d9567a', shade: '#8a2243' },
      { name: 'Crimson',    base: '#b0172e', shade: '#580813' },
      { name: 'Blush',      base: '#efb3bf', shade: '#b0617a' },
      { name: 'Plum',       base: '#6d2a62', shade: '#35102f' },
      { name: 'Coral',      base: '#e8705a', shade: '#963225' },
      { name: 'Rose gold',  base: '#c98a79', shade: '#7a4132', metal: 0.35 },
    ],
    emblems: ['heart', 'rings', 'flower', 'monogram', 'infinity', 'star'],
    defaultEmblem: 'heart', emblemScale: 0.43, emblemCenter: [0, 0.04],
    ornaments: [{ scale: 0.78, width: 0.034 }], skirt: 0.06,
  },
  butterfly: {
    label: 'Butterfly',
    colors: [
      { name: 'Lavender',  base: '#a98bd6', shade: '#5b3a92' },
      { name: 'Teal',      base: '#1f8a8a', shade: '#0b4545' },
      { name: 'Sky blue',  base: '#5fa4dc', shade: '#285d92' },
      { name: 'Peach',     base: '#f0a779', shade: '#a65830' },
      { name: 'Emerald',   base: '#1c8a5b', shade: '#0a4730' },
      { name: 'Sunset',    base: '#e5782f', shade: '#8a360b' },
    ],
    emblems: ['flower', 'leaf', 'star', 'monogram', 'moon', 'sparkle'],
    defaultEmblem: 'flower', emblemScale: 0.30, emblemCenter: [0, 0.02],
    ornaments: [{ scale: 0.80, width: 0.030 }], skirt: 0.045,
  },
  lotus: {
    label: 'Lotus',
    colors: [
      { name: 'Lotus pink',  base: '#e57aa8', shade: '#932d5c' },
      { name: 'Pearl white', base: '#efe9dd', shade: '#a39a86' },
      { name: 'Saffron',     base: '#e7a21f', shade: '#8c5a07' },
      { name: 'Jade',        base: '#3f9a79', shade: '#18563f' },
      { name: 'Indigo',      base: '#3a3f94', shade: '#16194f' },
      { name: 'Magenta',     base: '#b0207e', shade: '#54083c' },
    ],
    emblems: ['lotus', 'mandala', 'sun', 'moon', 'monogram', 'star'],
    defaultEmblem: 'lotus', emblemScale: 0.46, emblemCenter: [0, 0],
    ornaments: [{ scale: 0.82, width: 0.032 }, { scale: 0.50, width: 0.016 }], skirt: 0.035,
  },
};

// ============================================================================
//  SMALL HELPERS (no three.js here, so this part is easy to unit-test)
// ============================================================================
function sealRng(seed) {
  let a = (seed >>> 0) || 1;
  return function () { a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const sClamp01 = (x) => Math.max(0, Math.min(1, x));
const sStep = (a, b, x) => { const t = sClamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

function hexToRgb(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mixRgb = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function smoothCircular(arr, sigma) {
  const n = arr.length, rad = Math.ceil(sigma * 3), out = new Float32Array(n), k = [];
  let sum = 0;
  for (let i = -rad; i <= rad; i++) { const w = Math.exp(-(i * i) / (2 * sigma * sigma)); k.push(w); sum += w; }
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let j = -rad; j <= rad; j++) v += arr[(i + j + n * 4) % n] * k[j + rad];
    out[i] = v / sum;
  }
  return out;
}

// ============================================================================
//  OUTLINES: the stamped shape of each seal as r(theta) around an inner origin
// ============================================================================
const OUT_N = 720;

function rayPolygon(poly, ox, oy, th) {
  const dx = Math.cos(th), dy = Math.sin(th);
  let best = 0;
  for (let i = 0; i < poly.length; i++) {
    const p1 = poly[i], p2 = poly[(i + 1) % poly.length];
    const ex = p2[0] - p1[0], ey = p2[1] - p1[1];
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((p1[0] - ox) * ey - (p1[1] - oy) * ex) / den;
    const u = ((p1[0] - ox) * dy - (p1[1] - oy) * dx) / den;
    if (t > 0 && u >= 0 && u <= 1 && t > best) best = t;
  }
  return best;
}

function ellipseIn(x, y, cx, cy, rx, ry, rot) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const px = x - cx, py = y - cy;
  const u = px * c + py * s, v = -px * s + py * c;
  return (u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1;
}

function buildOutline(type) {
  let r = new Float32Array(OUT_N), ox = 0, oy = 0;
  if (type === 'classic') {
    r.fill(1);
  } else if (type === 'lotus') {
    const n = 12;
    for (let i = 0; i < OUT_N; i++) {
      const phi = (((i / OUT_N) * n) % 1);
      // wide rounded petals meeting in soft valleys, each with a slightly pointed tip
      const p = Math.pow(Math.sin(Math.PI * phi), 0.85);
      const tip = Math.pow(Math.max(0, 1 - Math.abs(2 * phi - 1)), 3) * 0.06;
      r[i] = 0.77 + 0.22 * p + tip;
    }
    r = smoothCircular(r, 2.5);
  } else if (type === 'heart') {
    const poly = [];
    for (let i = 0; i < 400; i++) {
      const t = (i / 400) * TAU;
      poly.push([(16 * Math.pow(Math.sin(t), 3)) / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]);
    }
    let A = 0, cx = 0, cy = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      const cr = p[0] * q[1] - q[0] * p[1];
      A += cr; cx += (p[0] + q[0]) * cr; cy += (p[1] + q[1]) * cr;
    }
    A *= 0.5; ox = cx / (6 * A); oy = cy / (6 * A);
    for (let i = 0; i < OUT_N; i++) r[i] = rayPolygon(poly, ox, oy, (i / OUT_N) * TAU);
    r = smoothCircular(r, 2);
  } else { // butterfly: union of wings + body, traced by rays, gaps up to 0.07 are filled
    const inside = (x, y) =>
      ellipseIn(x, y, 0.49, 0.31, 0.52, 0.38, 0.48) || ellipseIn(x, y, -0.49, 0.31, 0.52, 0.38, -0.48) ||
      ellipseIn(x, y, 0.37, -0.40, 0.37, 0.30, -0.40) || ellipseIn(x, y, -0.37, -0.40, 0.37, 0.30, 0.40) ||
      ellipseIn(x, y, 0, -0.10, 0.10, 0.40, 0);
    for (let i = 0; i < OUT_N; i++) {
      const th = (i / OUT_N) * TAU, dx = Math.cos(th), dy = Math.sin(th);
      let last = 0;
      for (let t = 0; t < 1.6; t += 0.004) {
        if (inside(dx * t, dy * t)) last = t; else if (t - last > 0.07) break;
      }
      r[i] = last;
    }
    r = smoothCircular(r, 5);
  }
  let max = 0; for (let i = 0; i < OUT_N; i++) max = Math.max(max, r[i]);
  for (let i = 0; i < OUT_N; i++) r[i] /= max;
  ox /= max; oy /= max;
  // bounding box of the stamped shape (in units where max radius = 1) -> its centre becomes the visual centre
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < OUT_N; i++) {
    const th = (i / OUT_N) * TAU, x = ox + r[i] * Math.cos(th), y = oy + r[i] * Math.sin(th);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const cxv = (x0 + x1) / 2, cyv = (y0 + y1) / 2;
  const half = Math.max(x1 - x0, y1 - y0) / 2;
  return { r, ox, oy, cx: cxv, cy: cyv, half };
}

/** the melted wax that flows out beyond the stamp: slightly irregular, never perfectly even */
function buildSkirt(type, rnd) {
  const base = SEAL_TYPES[type].skirt, t = new Float32Array(OUT_N);
  const ph = [], am = [];
  for (let k = 2; k <= 7; k++) { ph.push(rnd() * TAU); am.push((0.45 / k) * (0.6 + rnd() * 0.8)); }
  const lobes = [];
  for (let k = 0; k < 3; k++) lobes.push([rnd() * TAU, 0.18 + rnd() * 0.25, 0.25 + rnd() * 0.3]);
  for (let i = 0; i < OUT_N; i++) {
    const th = (i / OUT_N) * TAU;
    let v = 0;
    for (let k = 0; k < ph.length; k++) v += am[k] * Math.sin((k + 2) * th + ph[k]);
    for (const [a, w, h] of lobes) { let d = Math.abs(th - a); d = Math.min(d, TAU - d); v += h * Math.exp(-(d * d) / (w * w)); }
    t[i] = 1 + Math.max(0.015, base * (0.55 + 0.5 * v));
  }
  return t;
}

function tableAt(arr, th) {
  const f = (((th % TAU) + TAU) % TAU) / TAU * OUT_N;
  const i = Math.floor(f), j = (i + 1) % OUT_N, w = f - i;
  return arr[i] * (1 - w) + arr[j] * w;
}

// ============================================================================
//  GRID: a polar height-field mesh (rings x angles) shaped like the seal
// ============================================================================
const SEAL_M = 168;       // segments around
const SEAL_KIN = 52;      // rings inside the stamp
const SEAL_KSK = 14;      // rings in the melted-wax skirt
const H_FIELD = 0.105, H_RIM = 0.175, H_SKIRT = 0.07;   // heights, as a fraction of the seal radius

function sealHeight(t, tf) {
  if (t <= 1) {
    const rim = (H_RIM - H_FIELD) * Math.exp(-Math.pow((t - 0.90) / 0.055, 2));
    const field = H_FIELD * (0.985 + 0.015 * t);
    return field * (1 - sStep(0.93, 1.0, t)) + rim * (1 - sStep(0.96, 1.0, t)) + H_SKIRT * sStep(0.93, 1.0, t);
  }
  const q = Math.min(1, (t - 1) / (tf - 1));
  return H_SKIRT * Math.pow(Math.max(0, 1 - q * q), 0.55);
}

function buildSealGrid(type, seed) {
  const rnd = sealRng(seed);
  const outline = buildOutline(type);
  const skirt = buildSkirt(type, rnd);
  const M = SEAL_M, K = SEAL_KIN + SEAL_KSK;
  const nV = (K + 1) * (M + 1);
  const qx = new Float32Array(nV), qy = new Float32Array(nV), hh = new Float32Array(nV), tt = new Float32Array(nV), ang = new Float32Array(nV);
  let extent = 0;
  for (let k = 0; k <= K; k++) {
    for (let m = 0; m <= M; m++) {
      const th = (m / M) * TAU, rs = tableAt(outline.r, th), tf = tableAt(skirt, th);
      let t;
      if (k <= SEAL_KIN) t = Math.pow(k / SEAL_KIN, 0.75);
      else { const x = (k - SEAL_KIN) / SEAL_KSK; t = 1 + (tf - 1) * (1 - Math.pow(1 - x, 2)); }
      const rho = t * rs, i = k * (M + 1) + m;
      qx[i] = outline.ox + rho * Math.cos(th) - outline.cx;
      qy[i] = outline.oy + rho * Math.sin(th) - outline.cy;
      hh[i] = sealHeight(t, tf); tt[i] = t; ang[i] = th;
      extent = Math.max(extent, Math.abs(qx[i]), Math.abs(qy[i]));
    }
  }
  const idx = [];
  for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) {
    const a = k * (M + 1) + m, b = a + 1, c = a + (M + 1), d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  return { type, outline, skirt, M, K, nV, qx, qy, hh, tt, ang, idx, extent: extent * 1.02, rnd };
}

/** which broken piece every cell belongs to (jagged radial cracks) */
function assignPieces(grid, count, seed, crackAngle) {
  const rnd = sealRng(seed * 31 + 7), M = grid.M, K = grid.K;
  const n = Math.max(2, Math.min(5, count | 0));
  const b0 = crackAngle !== undefined ? crackAngle : rnd() * TAU;
  const base = [], jag = [];
  for (let i = 0; i < n; i++) {
    base.push(b0 + (i / n) * TAU + (rnd() - 0.5) * (n > 2 ? 0.5 : 0.12));
    jag.push([rnd() * TAU, rnd() * TAU, 0.10 + rnd() * 0.08]);
  }
  const ids = new Uint8Array(K * M);
  for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) {
    const u = (k + 0.5) / K, th = ((m + 0.5) / M) * TAU;
    let best = 0, bd = 1e9;
    for (let i = 0; i < n; i++) {
      const bi = base[i] + Math.sin(u * 11 + jag[i][0]) * jag[i][2] * (0.3 + u) + Math.sin(u * 23 + jag[i][1]) * jag[i][2] * 0.4 * u;
      let d = (th - bi) % TAU; if (d < 0) d += TAU;
      if (d < bd) { bd = d; best = i; }
    }
    ids[k * M + m] = best;
  }
  return { ids, n };
}

// ============================================================================
//  EMBLEMS (drawn white = raised, dark = carved). Unit space, y up, radius ~1.
// ============================================================================
const EMB_RAISED = '#ffffff', EMB_CARVED = '#303030';

function drawHeartPath(g, s, dy) {
  g.beginPath();
  for (let i = 0; i <= 200; i++) {
    const t = (i / 200) * TAU;
    const x = (16 * Math.pow(Math.sin(t), 3)) / 17 * s;
    const y = ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17) * s + dy;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}
function petal(g, len, w) {
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(w, len * 0.3, w * 0.9, len * 0.8, 0, len);
  g.bezierCurveTo(-w * 0.9, len * 0.8, -w, len * 0.3, 0, 0); g.closePath();
}
function layer(g, size, draw) {
  const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height;
  const l = c.getContext('2d'); l.setTransform(g.getTransform()); draw(l);
  const t = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.setTransform(t);
}

function drawEmblemUnit(g, id, ctxInfo) {
  g.fillStyle = EMB_RAISED; g.strokeStyle = EMB_RAISED; g.lineJoin = 'round'; g.lineCap = 'round';
  switch (id) {
    case 'heart': drawHeartPath(g, 0.98, 0.04); g.fill(); g.lineWidth = 0.05; g.stroke(); break;
    case 'star': {
      g.beginPath();
      for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.42 : 1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fill(); g.lineWidth = 0.07; g.stroke(); break;
    }
    case 'flower': {
      for (let i = 0; i < 8; i++) { g.save(); g.rotate((i * TAU) / 8); g.translate(0, 0.12); petal(g, 0.88, 0.30); g.fill(); g.restore(); }
      g.fillStyle = EMB_CARVED; g.beginPath(); g.arc(0, 0, 0.24, 0, TAU); g.fill();
      g.fillStyle = EMB_RAISED; g.beginPath(); g.arc(0, 0, 0.15, 0, TAU); g.fill(); break;
    }
    case 'crown': {
      g.beginPath(); g.moveTo(-0.85, -0.52); g.lineTo(-0.9, 0.2); g.lineTo(-0.42, -0.14); g.lineTo(0, 0.62);
      g.lineTo(0.42, -0.14); g.lineTo(0.9, 0.2); g.lineTo(0.85, -0.52); g.closePath(); g.fill(); g.lineWidth = 0.08; g.stroke();
      [[-0.9, 0.26], [0, 0.7], [0.9, 0.26]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 0.11, 0, TAU); g.fill(); });
      g.fillStyle = EMB_CARVED; g.fillRect(-0.8, -0.34, 1.6, 0.045);
      [-0.45, 0, 0.45].forEach((x) => { g.beginPath(); g.arc(x, -0.2, 0.05, 0, TAU); g.fill(); }); break;
    }
    case 'rings': {
      g.lineWidth = 0.16;
      g.beginPath(); g.arc(-0.34, -0.06, 0.52, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0.34, -0.06, 0.52, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(0.34, 0.58); g.lineTo(0.2, 0.78); g.lineTo(0.34, 0.98); g.lineTo(0.48, 0.78); g.closePath(); g.fill(); break;
    }
    case 'laurel': {
      for (const side of [-1, 1]) {
        g.lineWidth = 0.05; g.beginPath();
        for (let i = 0; i <= 40; i++) { const a = -1.45 + (i / 40) * 2.55, x = side * Math.cos(a) * 0.74, y = Math.sin(a) * 0.74; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke();
        for (let i = 0; i < 8; i++) {
          const a = -1.25 + i * 0.30, x = side * Math.cos(a) * 0.74, y = Math.sin(a) * 0.74;
          const tangent = Math.atan2(Math.cos(a), -side * Math.sin(a)) ;      // direction the branch is heading
          for (const o of [-0.62, 0.62]) {
            g.save(); g.translate(x, y); g.rotate(tangent - Math.PI / 2 + o);
            g.beginPath(); g.ellipse(0, 0.2, 0.105, 0.24, 0, 0, TAU); g.fill(); g.restore();
          }
        }
      }
      g.beginPath(); g.arc(0, -0.86, 0.09, 0, TAU); g.fill(); break;
    }
    case 'sun': {
      g.beginPath(); g.arc(0, 0, 0.36, 0, TAU); g.fill();
      for (let i = 0; i < 16; i++) {
        const a = (i * TAU) / 16, long = i % 2 === 0, r0 = 0.5, r1 = long ? 1 : 0.8, w = 0.075;
        g.save(); g.rotate(a); g.beginPath(); g.moveTo(r0, -w); g.lineTo(r1, 0); g.lineTo(r0, w); g.closePath(); g.fill(); g.restore();
      }
      g.fillStyle = EMB_CARVED; g.beginPath(); g.arc(0, 0, 0.16, 0, TAU); g.fill(); break;
    }
    case 'moon': {
      layer(g, 0, (l) => { l.fillStyle = EMB_RAISED; l.beginPath(); l.arc(0, 0, 0.92, 0, TAU); l.fill(); l.globalCompositeOperation = 'destination-out'; l.beginPath(); l.arc(0.42, 0.14, 0.78, 0, TAU); l.fill(); });
      g.beginPath(); g.moveTo(0.55, 0.52); g.lineTo(0.62, 0.34); g.lineTo(0.8, 0.28); g.lineTo(0.62, 0.2); g.lineTo(0.55, 0.02); g.lineTo(0.48, 0.2); g.lineTo(0.3, 0.28); g.lineTo(0.48, 0.34); g.closePath(); g.fill(); break;
    }
    case 'infinity': {
      g.lineWidth = 0.15; g.beginPath();
      for (let i = 0; i <= 160; i++) { const t = (i / 160) * TAU, d = 1 + Math.sin(t) * Math.sin(t); const x = (Math.cos(t) / d) * 1.05, y = (Math.sin(t) * Math.cos(t) / d) * 1.2; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.closePath(); g.stroke(); break;
    }
    case 'leaf': {
      g.beginPath(); g.moveTo(0, -0.95); g.bezierCurveTo(0.85, -0.45, 0.85, 0.45, 0, 0.95); g.bezierCurveTo(-0.85, 0.45, -0.85, -0.45, 0, -0.95); g.fill();
      g.strokeStyle = EMB_CARVED; g.lineWidth = 0.05; g.beginPath(); g.moveTo(0, -0.9); g.lineTo(0, 0.7); g.stroke();
      g.lineWidth = 0.03; for (let i = 0; i < 4; i++) { const y = -0.5 + i * 0.3; g.beginPath(); g.moveTo(0, y); g.lineTo(0.32, y + 0.2); g.moveTo(0, y); g.lineTo(-0.32, y + 0.2); g.stroke(); } break;
    }
    case 'sparkle': {
      const four = (cx, cy, s) => { g.beginPath(); g.moveTo(cx, cy + s); g.quadraticCurveTo(cx + s * 0.1, cy + s * 0.1, cx + s, cy); g.quadraticCurveTo(cx + s * 0.1, cy - s * 0.1, cx, cy - s); g.quadraticCurveTo(cx - s * 0.1, cy - s * 0.1, cx - s, cy); g.quadraticCurveTo(cx - s * 0.1, cy + s * 0.1, cx, cy + s); g.closePath(); g.fill(); };
      four(-0.1, -0.05, 0.85); four(0.72, 0.62, 0.32); four(-0.72, 0.6, 0.22); break;
    }
    case 'lotus': {
      const spec = [[-66, 0.72], [-33, 0.88], [0, 1], [33, 0.88], [66, 0.72]];
      for (const [d, l] of spec) { g.save(); g.translate(0, -0.55); g.rotate((-d * Math.PI) / 180); petal(g, 1.5 * l, 0.36); g.fill(); g.restore(); }
      g.fillStyle = EMB_CARVED; g.lineWidth = 0.03; g.strokeStyle = EMB_CARVED; g.beginPath(); g.moveTo(0, -0.45); g.lineTo(0, 0.55); g.stroke(); break;
    }
    case 'mandala': {
      for (let i = 0; i < 12; i++) { g.save(); g.rotate((i * TAU) / 12); g.translate(0, 0.52); petal(g, 0.46, 0.16); g.fill(); g.restore(); }
      for (let i = 0; i < 8; i++) { g.save(); g.rotate((i * TAU) / 8 + 0.39); g.translate(0, 0.22); petal(g, 0.30, 0.11); g.fill(); g.restore(); }
      g.beginPath(); g.arc(0, 0, 0.14, 0, TAU); g.fill(); break;
    }
    default: break;
  }
}

/** custom image emblem: any picture, drawn as a white silhouette (its alpha) */
function drawImageEmblem(g, img, ctxInfo) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const l = c.getContext('2d');
  const k = Math.min(256 / (img.naturalWidth || img.width), 256 / (img.naturalHeight || img.height));
  const w = (img.naturalWidth || img.width) * k, h = (img.naturalHeight || img.height) * k;
  l.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h);
  l.globalCompositeOperation = 'source-in'; l.fillStyle = '#fff'; l.fillRect(0, 0, 256, 256);
  g.save(); g.scale(1, -1); g.drawImage(c, -1, -1, 2, 2); g.restore();
}

// ============================================================================
//  TEXTURES: a relief (height) map and a colour map with baked crevice shading
// ============================================================================
function boxBlur(src, w, h, r, passes) {
  let a = Float32Array.from(src), b = new Float32Array(src.length);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      let acc = 0; const row = y * w;
      for (let x = -r; x <= r; x++) acc += a[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[row + x] = acc / (2 * r + 1);
        acc += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = acc / (2 * r + 1);
        acc += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x];
      }
    }
  }
  return a;
}

/**
 * Draws both maps in "outline space" so that the emblem sits exactly on the seal.
 * opts: { type, color:{base,shade,metal}, emblem, monogram, seed, grid, imageEmblem }
 */
function drawSealMaps(opts) {
  const { type, grid } = opts, spec = SEAL_TYPES[type];
  const S = 512, E = grid.extent, P = (S / 2) / E;       // pixels per outline unit
  const hc = document.createElement('canvas'); hc.width = S; hc.height = S;
  const g = hc.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);

  // stamped inner rings that follow the outline of the seal
  const poly = [];
  for (let i = 0; i < 360; i++) {
    const th = (i / 360) * TAU, rr = tableAt(grid.outline.r, th);
    poly.push([grid.outline.ox + rr * Math.cos(th) - grid.outline.cx, grid.outline.oy + rr * Math.sin(th) - grid.outline.cy]);
  }
  g.save(); g.translate(S / 2, S / 2); g.scale(P, -P);
  g.strokeStyle = EMB_RAISED; g.lineJoin = 'round';
  for (const o of spec.ornaments) {
    g.lineWidth = o.width; g.beginPath();
    poly.forEach((p, i) => { const x = p[0] * o.scale, y = p[1] * o.scale; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
    g.closePath(); g.stroke();
  }
  g.restore();

  // the emblem
  const er = (opts.emblemScale || spec.emblemScale), [ex, ey] = spec.emblemCenter;
  const emb = opts.emblem || spec.defaultEmblem;
  if (emb === 'monogram') {
    const text = String(opts.monogram || 'AB').slice(0, 3);
    const n = text.length, fs = er * P * (n === 1 ? 1.9 : n === 2 ? 1.45 : 1.05);
    g.save(); g.fillStyle = EMB_RAISED; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'italic 700 ' + fs + 'px "Playfair Display", "Times New Roman", Georgia, serif';
    g.fillText(text, S / 2 + ex * P, S / 2 - ey * P + fs * 0.04); g.restore();
  } else if (emb && emb.image) {
    g.save(); g.translate(S / 2 + ex * P, S / 2 - ey * P); g.scale(er * P, -er * P); drawImageEmblem(g, emb.image); g.restore();
  } else if (emb !== 'none') {
    g.save(); g.translate(S / 2 + ex * P, S / 2 - ey * P); g.scale(er * P, -er * P); drawEmblemUnit(g, emb); g.restore();
  }

  // soften the relief so it reads as pressed wax, not cut paper
  const id = g.getImageData(0, 0, S, S), H = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) H[i] = id.data[i * 4] / 255;
  const Hs = boxBlur(H, S, S, 1, 2), Hl = boxBlur(H, S, S, 9, 2);
  const hOut = document.createElement('canvas'); hOut.width = S; hOut.height = S;
  const hg = hOut.getContext('2d'), hd = hg.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { const v = Math.round(Hs[i] * 255); hd.data[i * 4] = v; hd.data[i * 4 + 1] = v; hd.data[i * 4 + 2] = v; hd.data[i * 4 + 3] = 255; }
  hg.putImageData(hd, 0, 0);

  // colour: base wax + mottling + darker crevices + lighter raised edges
  const rnd = sealRng(opts.seed * 13 + 5), base = hexToRgb(opts.color.base), shade = hexToRgb(opts.color.shade);
  const nz = [];
  for (let o = 0; o < 2; o++) { const n = o ? 40 : 14, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = rnd(); nz.push([n, a]); }
  const sample = ([n, a], u, v) => {
    const x = u * (n - 1), y = v * (n - 1), x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(n - 1, x0 + 1), y1 = Math.min(n - 1, y0 + 1), fx = x - x0, fy = y - y0;
    return (a[y0 * n + x0] * (1 - fx) + a[y0 * n + x1] * fx) * (1 - fy) + (a[y1 * n + x0] * (1 - fx) + a[y1 * n + x1] * fx) * fy;
  };
  const cc = document.createElement('canvas'); cc.width = S; cc.height = S;
  const cg = cc.getContext('2d'), cd = cg.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S, v = y / S;
    const dxo = (x - S / 2) / (S / 2), dyo = (y - S / 2) / (S / 2), rr = Math.sqrt(dxo * dxo + dyo * dyo);
    const ao = sClamp01((Hl[i] - Hs[i]) * 5.0), hi = sClamp01((Hs[i] - Hl[i]) * 4.0);
    const mott = (sample(nz[0], u, v) - 0.5) * 0.22 + (sample(nz[1], u, v) - 0.5) * 0.10;
    let c = mixRgb(base, shade, sClamp01(ao * 0.85 + Math.max(0, rr - 0.8) * 0.5 + (0.5 - Hs[i]) * 0.0));
    const k = 1 + mott + hi * 0.20;
    cd.data[i * 4] = Math.max(0, Math.min(255, c[0] * k + hi * 14));
    cd.data[i * 4 + 1] = Math.max(0, Math.min(255, c[1] * k + hi * 12));
    cd.data[i * 4 + 2] = Math.max(0, Math.min(255, c[2] * k + hi * 12));
    cd.data[i * 4 + 3] = 255;
  }
  cg.putImageData(cd, 0, 0);
  return { colorCanvas: cc, heightCanvas: hOut, size: S };
}

// ============================================================================
//  COLOUR / EMBLEM RESOLVERS
// ============================================================================
function resolveSealColor(type, color) {
  const list = (SEAL_TYPES[type] || SEAL_TYPES.classic).colors;
  if (color === undefined || color === null) return list[0];
  if (typeof color === 'number') return list[Math.max(0, Math.min(list.length - 1, color | 0))];
  if (typeof color === 'string') {
    const hit = list.find((c) => c.name.toLowerCase() === color.toLowerCase());
    if (hit) return hit;
    const rgb = hexToRgb(color).map((v) => Math.round(v * 0.45));      // any custom hex: derive the crevice tone
    return { name: 'Custom', base: color, shade: '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('') };
  }
  const base = color.base || list[0].base;
  const rgb = hexToRgb(base).map((v) => Math.round(v * 0.45));
  return { name: color.name || 'Custom', base, shade: color.shade || '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join(''), metal: color.metal || 0 };
}

// The dissolve field: a sweeping front (from one side of the seal to the other) broken up by chunky noise.
// The SAME formula runs in the shader (to erase the wax) and in JS (to time each dust particle), so they match.
const DISSOLVE_GLSL = `
varying vec3 vLocal;
uniform float uSweep;
uniform vec2 uDir;
uniform float uR;
uniform vec4 uPh;
float dissolveT(vec3 lp) {
  vec2 p = lp.xy / uR;
  float s = clamp(dot(p, uDir) * 0.5 + 0.5, 0.0, 1.0);
  float n = 0.5 + 0.25 * sin(p.x * 7.0 + uPh.x) * sin(p.y * 6.0 + uPh.y)
                + 0.15 * sin(p.x * 13.0 - p.y * 11.0 + uPh.z)
                + 0.10 * sin(p.x * 21.0 + p.y * 17.0 + uPh.w);
  return s * 0.62 + clamp(n, 0.0, 1.0) * 0.38;
}
`;
function dissolveTJS(x, y, R, dir, ph) {
  const px = x / R, py = y / R;
  const s = sClamp01((px * dir[0] + py * dir[1]) * 0.5 + 0.5);
  const n = 0.5 + 0.25 * Math.sin(px * 7 + ph[0]) * Math.sin(py * 6 + ph[1]) + 0.15 * Math.sin(px * 13 - py * 11 + ph[2]) + 0.10 * Math.sin(px * 21 + py * 17 + ph[3]);
  return s * 0.62 + sClamp01(n) * 0.38;
}
function patchDissolve(material, U, isDepth) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSweep = U.uSweep; shader.uniforms.uDir = U.uDir; shader.uniforms.uR = U.uR; shader.uniforms.uPh = U.uPh;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + DISSOLVE_GLSL)
      .replace('void main() {', 'void main() {\n  float te = dissolveT(vLocal) - uSweep;\n  if (uSweep >= 0.0 && te < 0.0) discard;\n');
    if (!isDepth) {
      // the wax right at the crumbling edge turns to dark ash
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n  if (uSweep >= 0.0) { float edge = 1.0 - smoothstep(0.0, 0.07, te); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.14, 0.13), edge * 0.85); }');
    }
  };
  material.customProgramCacheKey = () => 'sealDissolve' + (isDepth ? 'D' : 'M');
}

const DUST_VERT = `
attribute vec3 aColor;
attribute vec4 aRand;
attribute float aT;
uniform float uTime, uSweepDur, uLife, uDrift, uScale, uSize;
uniform vec3 uWind;
varying vec3 vCol;
varying float vAlpha;
void main() {
  float t0 = aT * uSweepDur;
  float lt = clamp((uTime - t0) / uLife, 0.0, 1.0);
  float act = step(0.0, uTime - t0);
  vec3 drift = uWind * uDrift * (0.55 + aRand.x * 0.9) * pow(lt, 1.35) * 2.4;
  float ang = aRand.y * 6.2831 + lt * (2.5 + aRand.z * 5.0);
  vec3 swirl = vec3(cos(ang), sin(ang * 1.37), sin(ang * 0.73) * 0.6) * (0.06 + 0.22 * aRand.w) * lt;
  vec3 p = position + drift + swirl;
  p.y += lt * lt * 0.18;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float sz = uSize * (0.6 + aRand.w * 0.9) * (1.0 - 0.55 * lt);
  gl_PointSize = max(1.0, sz * uScale / -mv.z);
  vAlpha = act * (1.0 - smoothstep(0.5, 1.0, lt)) * (0.6 + 0.4 * aRand.x);
  vec3 ash = mix(vec3(0.16, 0.145, 0.135), vec3(0.62, 0.58, 0.53), aRand.z);
  vCol = mix(aColor * 1.05, ash, smoothstep(0.0, 0.45, lt));
}
`;
const DUST_FRAG = `
varying vec3 vCol;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.15, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vCol, a);
}
`;

const SEAL_SIZE_MUL = { classic: 1.0, heart: 1.02, butterfly: 1.12, lotus: 1.05 };

// ============================================================================
//  SCENE FACTORY  (plain three.js — the React component below just wraps it)
// ============================================================================
function createWaxSealScene(mount, cfg, live) {
  const { envelope, cameraDistance, assets } = cfg;
  const owned = [];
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
  if (THREE.LinearSRGBColorSpace !== undefined && 'outputColorSpace' in renderer) renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  if ('useLegacyLights' in renderer) renderer.useLegacyLights = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  { const { w, h } = size(); renderer.setSize(w, h); }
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
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.left = -3; keyLight.shadow.camera.right = 3;
  keyLight.shadow.camera.top = 3; keyLight.shadow.camera.bottom = -3;
  keyLight.shadow.bias = -0.0004;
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
  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(EW, EH, ET), new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.78, metalness: 0.04 }));
  bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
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
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  {
    const pa = flapGeo.attributes.position, ua = flapGeo.attributes.uv;
    for (let i = 0; i < pa.count; i++) ua.setXY(i, (pa.getX(i) + EW / 2) / EW, 1.0 + pa.getY(i) / (EH * 0.56));
  }
  const flapTex = resolveTexture(assets.flap, createFlapTexture, owned);
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, EH / 2, ET / 2 + 0.005);
  const flapMesh = new THREE.Mesh(flapGeo, new THREE.MeshStandardMaterial({ map: flapTex, roughness: 0.72, metalness: 0.08 }));
  flapMesh.castShadow = true; flapMesh.receiveShadow = true;
  flapPivot.add(flapMesh);
  envelopeGroup.add(flapPivot);

  const cardTex = resolveTexture(assets.card, createInvitationCardTexture, owned);
  const cardMat = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.58, metalness: 0.04 });
  const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.8 });
  const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(EW * 0.88, EH * 0.86, 0.025), [cardEdgeMat, cardEdgeMat, cardEdgeMat, cardEdgeMat, cardMat, cardEdgeMat]);
  cardMesh.castShadow = true; cardMesh.receiveShadow = true;
  envelopeGroup.add(cardMesh);

  // ==========================================================================
  //  WHERE THE WAX SITS: it rests on the flap tip and runs over the small step
  //  between the flap and the envelope body.
  // ==========================================================================
  const BODY_Z = ET / 2;
  const FLAP_Z = ET / 2 + 0.005 + 0.015 + 0.004;
  function flapEdgeY(x) {
    const ax = Math.abs(x);
    if (ax < 0.16) { const u = x / 0.16; return EH * 0.04 * u * u; }
    const x0 = EW * 0.22, xc = EW * 0.14, x1 = 0.16, y0 = -0.34 * EH, yc = -0.44 * EH, y1 = -0.46 * EH;
    const xx = Math.min(ax, x0);
    let lo = 0, hi = 1;
    for (let k = 0; k < 24; k++) {
      const t = (lo + hi) / 2, px = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * xc + t * t * x1;
      if (px > xx) lo = t; else hi = t;
    }
    const t = (lo + hi) / 2;
    return EH / 2 + (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * yc + t * t * y1;
  }
  function surfaceZ(x, y) {
    return BODY_Z + (FLAP_Z - BODY_Z) * sStep(-0.05, 0.05, y - flapEdgeY(x)) - 0.001;
  }

  // ==========================================================================
  //  THE SEAL
  // ==========================================================================
  const sealGroup = new THREE.Group();
  envelopeGroup.add(sealGroup);
  let seal = null;            // { grid, mesh, geo, mat, wallMat, tex[], cfg, normals }
  let pieces = [];            // broken chunks, simulated while falling
  let animState = 'rest';
  let activeTimeline = null;

  function disposeSeal() {
    if (!seal) return;
    sealGroup.remove(seal.mesh);
    seal.geo.dispose(); seal.mat.dispose(); seal.wallMat.dispose(); seal.depthMat.dispose();
    seal.tex.forEach((t) => t.dispose());
    seal = null;
  }
  function clearPieces() {
    pieces.forEach((p) => { envelopeGroup.remove(p.group); p.mesh.geometry.dispose(); });
    pieces = [];
  }

  function buildSeal(sc) {
    disposeSeal(); clearDust();
    const type = SEAL_TYPES[sc.type] ? sc.type : 'classic';
    const color = resolveSealColor(type, sc.color);
    const grid = buildSealGrid(type, sc.seed);
    const maps = drawSealMaps({ type, grid, color, emblem: sc.emblem, monogram: sc.monogram, seed: sc.seed, emblemScale: sc.emblemScale });
    const colorTex = new THREE.CanvasTexture(maps.colorCanvas); colorTex.anisotropy = 8;
    const bumpTex = new THREE.CanvasTexture(maps.heightCanvas); bumpTex.anisotropy = 8;

    const R = sc.size * (SEAL_SIZE_MUL[type] || 1);
    const sx = sc.offset[0], sy = sc.offset[1];
    sealGroup.position.set(sx, sy, 0);
    const cs = Math.cos(sc.tilt), sn = Math.sin(sc.tilt);

    const nV = grid.nV, pos = new Float32Array(nV * 3), uv = new Float32Array(nV * 2), base = new Float32Array(nV);
    for (let i = 0; i < nV; i++) {
      const x = (cs * grid.qx[i] - sn * grid.qy[i]) * R, y = (sn * grid.qx[i] + cs * grid.qy[i]) * R;
      const zb = surfaceZ(sx + x, sy + y);
      base[i] = zb;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = zb + grid.hh[i] * R;
      uv[i * 2] = (grid.qx[i] / grid.extent + 1) / 2; uv[i * 2 + 1] = (grid.qy[i] / grid.extent + 1) / 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(grid.idx);
    geo.computeVertexNormals();
    // clean up the poles / seam so there is no visible line where the grid wraps around
    {
      const nrm = geo.attributes.normal, M1 = grid.M + 1;
      for (let k = 0; k <= grid.K; k++) {
        const a = k * M1, b = a + grid.M;
        const nx = (nrm.getX(a) + nrm.getX(b)) / 2, ny = (nrm.getY(a) + nrm.getY(b)) / 2, nz = (nrm.getZ(a) + nrm.getZ(b)) / 2;
        const l = Math.hypot(nx, ny, nz) || 1;
        nrm.setXYZ(a, nx / l, ny / l, nz / l); nrm.setXYZ(b, nx / l, ny / l, nz / l);
      }
      for (let m = 0; m <= grid.M; m++) nrm.setXYZ(m, 0, 0, 1);
      nrm.needsUpdate = true;
    }
    const metal = color.metal || 0;
    const mat = new THREE.MeshPhysicalMaterial({
      map: colorTex, bumpMap: bumpTex, bumpScale: sc.relief,
      color: 0xffffff, roughness: sc.gloss, metalness: metal,
      clearcoat: 0.55, clearcoatRoughness: Math.min(0.6, sc.gloss * 0.7),
      emissive: new THREE.Color(color.base).multiplyScalar(0.06),
    });
    const wallRgb = mixRgb(hexToRgb(color.base), [255, 245, 230], 0.28).map(Math.round);
    const wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('rgb(' + wallRgb.join(',') + ')'), roughness: 0.85, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true; mesh.receiveShadow = false;
    // dissolve set-up: same field for the visible wax and for its shadow
    const drnd = sealRng(sc.seed * 7 + 3);
    const da = 0.55 + (drnd() - 0.5) * 0.5, dir = [Math.cos(da), Math.sin(da)];
    const ph = [drnd() * TAU, drnd() * TAU, drnd() * TAU, drnd() * TAU];
    const dU = { uSweep: { value: -1 }, uDir: { value: new THREE.Vector2(dir[0], dir[1]) }, uR: { value: R }, uPh: { value: new THREE.Vector4(ph[0], ph[1], ph[2], ph[3]) } };
    patchDissolve(mat, dU, false);
    const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    patchDissolve(depthMat, dU, true);
    mesh.customDepthMaterial = depthMat;
    sealGroup.add(mesh);
    const colorData = maps.colorCanvas.getContext('2d').getImageData(0, 0, maps.size, maps.size).data;
    seal = { grid, mesh, geo, mat, wallMat, depthMat, dU, diss: { dir, ph }, colorData, csize: maps.size, tex: [colorTex, bumpTex], cfg: sc, R, pos, base, uv, sx, sy, type };
    sealGroup.visible = animState === 'rest';
    sealGroup.scale.set(1, 1, 1);
  }

  // ---- breaking the seal: split the mesh along jagged radial cracks -----------
  function splitSeal() {
    const { grid, geo, R, pos, base, uv, sx, sy, cfg: sc } = seal;
    const M = grid.M, K = grid.K, M1 = M + 1;
    const crack = sc.type === 'heart' ? Math.PI / 2 : undefined;
    const { ids, n } = assignPieces(grid, sc.pieces, sc.seed, crack);
    const nrm = geo.attributes.normal;
    clearPieces();
    for (let pi = 0; pi < n; pi++) {
      const map = new Map(), P = [], N = [], UV = [], idx = [], wP = [], wN = [], wUV = [], wIdx = [];
      const vert = (v) => {
        if (map.has(v)) return map.get(v);
        const li = P.length / 3; map.set(v, li);
        P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); N.push(nrm.getX(v), nrm.getY(v), nrm.getZ(v)); UV.push(uv[v * 2], uv[v * 2 + 1]);
        return li;
      };
      const wall = (va, vb, cx, cy) => {
        const ax = pos[va * 3], ay = pos[va * 3 + 1], az = pos[va * 3 + 2], bx = pos[vb * 3], by = pos[vb * 3 + 1], bz = pos[vb * 3 + 2];
        let nx = by - ay, ny = -(bx - ax); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        if (nx * ((ax + bx) / 2 - cx) + ny * ((ay + by) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
        const b0 = wP.length / 3, zb = (base[va] + base[vb]) / 2 - 0.006;
        wP.push(ax, ay, az, bx, by, bz, ax, ay, zb, bx, by, zb);
        for (let i = 0; i < 4; i++) { wN.push(nx, ny, 0); }
        wUV.push(0, 1, 1, 1, 0, 0, 1, 0);
        wIdx.push(b0, b0 + 2, b0 + 1, b0 + 1, b0 + 2, b0 + 3);
      };
      let sxm = 0, sym = 0, szm = 0, cnt = 0;
      for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) {
        if (ids[k * M + m] !== pi) continue;
        const a = k * M1 + m, b = a + 1, c = a + M1, d = c + 1;
        idx.push(vert(a), vert(c), vert(b), vert(b), vert(c), vert(d));
        sxm += pos[a * 3] + pos[d * 3]; sym += pos[a * 3 + 1] + pos[d * 3 + 1]; szm += pos[a * 3 + 2] + pos[d * 3 + 2]; cnt += 2;
      }
      if (!cnt) continue;
      const cx = sxm / cnt, cy = sym / cnt, cz = szm / cnt;
      for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) {
        if (ids[k * M + m] !== pi) continue;
        const a = k * M1 + m, b = a + 1, c = a + M1, d = c + 1;
        if (ids[k * M + ((m + 1) % M)] !== pi) wall(b, d, cx, cy);
        if (ids[k * M + ((m + M - 1) % M)] !== pi) wall(a, c, cx, cy);
        if (k + 1 < K && ids[(k + 1) * M + m] !== pi) wall(c, d, cx, cy);
        if (k > 0 && ids[(k - 1) * M + m] !== pi) wall(a, b, cx, cy);
      }
      // join top + walls in one geometry with two material groups
      const nt = P.length / 3;
      const allP = P.concat(wP), allN = N.concat(wN), allUV = UV.concat(wUV);
      const allIdx = idx.concat(wIdx.map((i) => i + nt));
      for (let i = 0; i < allP.length; i += 3) { allP[i] -= cx; allP[i + 1] -= cy; allP[i + 2] -= cz; }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(allP), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(allN), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(allUV), 2));
      g.setIndex(allIdx);
      g.addGroup(0, idx.length, 0); g.addGroup(idx.length, wIdx.length, 1);
      const mesh = new THREE.Mesh(g, [seal.mat, seal.wallMat]);
      mesh.castShadow = true;
      const group = new THREE.Group();
      group.add(mesh);
      group.position.set(sx + cx, sy + cy, cz);
      envelopeGroup.add(group);
      const out = Math.hypot(cx, cy) > 1e-4 ? [cx / Math.hypot(cx, cy), cy / Math.hypot(cx, cy)] : [Math.cos(pi * 2), Math.sin(pi * 2)];
      const rnd = sealRng(sc.seed * 17 + pi * 5);
      const kick = sc.breakKick;
      pieces.push({
        group, mesh, age: 0,
        v: new THREE.Vector3(out[0] * 0.55 * kick + (rnd() - 0.5) * 0.2, out[1] * 0.35 * kick + 0.55 * kick, 0.85 * kick + rnd() * 0.5 * kick),
        w: new THREE.Vector3((rnd() - 0.5) * 7 * kick, (rnd() - 0.5) * 7 * kick, (rnd() - 0.5) * 8 * kick),
      });
    }
    sealGroup.visible = false;
  }

  // ---- Thanos-style disintegration: the wax erodes along a front while its own surface turns into ash particles
  let dust = null;
  function dustScale() { const { h } = size(); return (h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360)); }
  function clearDust() {
    if (!dust) return;
    envelopeGroup.remove(dust.group); dust.points.geometry.dispose(); dust.mat.dispose(); dust = null;
  }
  function startDust(sweepDur) {
    const { grid, pos, uv, colorData, csize, diss, R, cfg } = seal;
    const M = grid.M, K = grid.K, M1 = M + 1, N = Math.round(cfg.dustCount || 5200);
    // pick surface points with probability proportional to area
    const cum = new Float32Array(K * M); let tot = 0;
    for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) {
      const a = k * M1 + m, b = a + 1, c = a + M1, d = c + 1;
      tot += Math.abs((pos[d * 3] - pos[a * 3]) * (pos[c * 3 + 1] - pos[b * 3 + 1]) - (pos[d * 3 + 1] - pos[a * 3 + 1]) * (pos[c * 3] - pos[b * 3])) * 0.5 + 1e-9;
      cum[k * M + m] = tot;
    }
    const P = new Float32Array(N * 3), C = new Float32Array(N * 3), Rn = new Float32Array(N * 4), T = new Float32Array(N);
    const rng = sealRng(cfg.seed * 91 + 11);
    for (let i = 0; i < N; i++) {
      const r = rng() * tot; let lo = 0, hi = cum.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
      const k = Math.floor(lo / M), m = lo % M, a = k * M1 + m, b = a + 1, c = a + M1, d = c + 1;
      const fu = rng(), fv = rng();
      const bil = (arr, st, o) => { const t = arr[a * st + o] * (1 - fu) + arr[b * st + o] * fu, bt = arr[c * st + o] * (1 - fu) + arr[d * st + o] * fu; return t * (1 - fv) + bt * fv; };
      const x = bil(pos, 3, 0), y = bil(pos, 3, 1), z = bil(pos, 3, 2), u = bil(uv, 2, 0), v = bil(uv, 2, 1);
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      const ix = Math.max(0, Math.min(csize - 1, Math.round(u * csize))), iy = Math.max(0, Math.min(csize - 1, Math.round((1 - v) * csize))), ci = (iy * csize + ix) * 4;
      C[i * 3] = colorData[ci] / 255; C[i * 3 + 1] = colorData[ci + 1] / 255; C[i * 3 + 2] = colorData[ci + 2] / 255;
      T[i] = Math.max(0, dissolveTJS(x, y, R, diss.dir, diss.ph) + (rng() - 0.5) * 0.03);
      Rn[i * 4] = rng(); Rn[i * 4 + 1] = rng(); Rn[i * 4 + 2] = rng(); Rn[i * 4 + 3] = rng();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(C, 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(Rn, 4));
    geo.setAttribute('aT', new THREE.BufferAttribute(T, 1));
    const life = 1.9;
    const mat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, transparent: true, depthWrite: false,
      uniforms: {
        uTime: { value: 0 }, uSweepDur: { value: sweepDur }, uLife: { value: life },
        uDrift: { value: cfg.dustDrift || 1 }, uScale: { value: dustScale() }, uSize: { value: 0.026 },
        uWind: { value: new THREE.Vector3(0.85, 0.55, 0.35) },
      },
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    const group = new THREE.Group();
    group.position.copy(sealGroup.position);
    group.add(points);
    envelopeGroup.add(group);
    dust = { group, points, mat, t: 0, sweepDur, life };
    seal.dU.uSweep.value = 0;
  }
  function stepDust(dt) {
    if (!dust) return;
    dust.t += dt;
    const sw = dust.t / dust.sweepDur;
    if (seal) seal.dU.uSweep.value = Math.min(1.05, sw);
    dust.mat.uniforms.uTime.value = dust.t;
    if (sw >= 1.04 && sealGroup.visible) sealGroup.visible = false;
    if (dust.t > dust.sweepDur + dust.life + 0.1) clearDust();
  }

  function stepPieces(dt) {
    if (!pieces.length) return;
    const g = live.seal.breakGravity;
    for (const p of pieces) {
      if (!p.group.visible) continue;
      p.age += dt;
      p.v.y -= g * dt * sStep(0, 0.12, p.age);       // the chunks hang for a heartbeat, then drop
      p.v.multiplyScalar(1 - 0.35 * dt);
      p.group.position.addScaledVector(p.v, dt);
      p.group.rotation.x += p.w.x * dt; p.group.rotation.y += p.w.y * dt; p.group.rotation.z += p.w.z * dt;
      if (p.group.position.y < -3.6) p.group.visible = false;
    }
  }

  // ==========================================================================
  //  ANIMATION
  // ==========================================================================
  const emit = (stage) => { if (live.onStage) live.onStage(stage); };
  function openSeal() {
    if (animState !== 'rest' || !seal) return;
    animState = 'opening';
    const cfg = seal.cfg;
    const d = (live.reducedMotion ? 0.55 : 1) / (live.seal.breakSpeed || 1);
    if (activeTimeline) activeTimeline.kill();
    activeTimeline = gsap.timeline({ onComplete: () => { animState = 'open'; emit('open'); if (live.onOpen) live.onOpen(); } });
    if (cfg.openStyle === 'crack') {
      emit('cracking');
      activeTimeline.to(sealGroup.scale, { x: 0.965, y: 0.965, z: 0.88, duration: 0.14 * d, ease: 'power2.in' }, 0);
      activeTimeline.call(() => { splitSeal(); emit('falling'); }, null, 0.15 * d);
      activeTimeline.call(() => emit('opening'), null, 0.55 * d);
      activeTimeline.to(flapPivot.rotation, { x: -Math.PI * 0.90, duration: 0.90 * d, ease: 'power3.inOut' }, 0.55 * d);
      activeTimeline.to(cardMesh.position, { y: EH * 0.72, z: ET * 0.35, duration: 0.95 * d, ease: 'power2.out' }, 0.95 * d);
    } else {
      // disintegrate: a tiny shiver, then the wax crumbles into ash from one side and blows away
      const sweep = (cfg.dustDuration || 1.6) * d;
      const t0 = 0.28 * d, tOpen = t0 + sweep * 0.62;
      emit('disintegrating');
      activeTimeline.to(sealGroup.scale, { x: 1.018, y: 1.018, z: 1.0, duration: 0.10 * d, ease: 'sine.inOut', yoyo: true, repeat: 2 }, 0);
      activeTimeline.call(() => { sealGroup.scale.set(1, 1, 1); startDust(sweep); }, null, t0);
      activeTimeline.call(() => emit('opening'), null, tOpen);
      activeTimeline.to(flapPivot.rotation, { x: -Math.PI * 0.90, duration: 0.90 * d, ease: 'power3.inOut' }, tOpen);
      activeTimeline.to(cardMesh.position, { y: EH * 0.72, z: ET * 0.35, duration: 0.95 * d, ease: 'power2.out' }, tOpen + 0.40 * d);
    }
  }
  function replay() {
    if (activeTimeline) { activeTimeline.kill(); activeTimeline = null; }
    animState = 'rest';
    clearPieces(); clearDust();
    if (seal) seal.dU.uSweep.value = -1;
    flapPivot.rotation.set(0, 0, 0);
    cardMesh.position.set(0, 0, 0);
    sealGroup.scale.set(1, 1, 1);
    sealGroup.visible = true;
    emit('rest');
  }

  // ==========================================================================
  //  POINTER
  // ==========================================================================
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const dom = renderer.domElement;
  let downAt = null;
  function hitTest(e) {
    const r = dom.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const objs = [bodyMesh, flapMesh]; if (seal) objs.push(seal.mesh);
    return raycaster.intersectObjects(objs, false).length > 0;
  }
  const onMove = (e) => {
    if (!live.interactive || animState !== 'rest') { mount.style.cursor = ''; return; }
    mount.style.cursor = hitTest(e) ? 'pointer' : '';
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 10) { downAt = null; openSeal(); }
  };
  const onDown = (e) => { if (live.interactive && animState === 'rest' && hitTest(e)) downAt = { x: e.clientX, y: e.clientY }; };
  const onUp = () => { if (downAt) { downAt = null; if (animState === 'rest') openSeal(); } };
  dom.addEventListener('pointermove', onMove);
  dom.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);

  const onResize = () => { const { w, h } = size(); renderer.setSize(w, h); updateCamera(); if (dust) dust.mat.uniforms.uScale.value = dustScale(); };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  if (ro) ro.observe(mount); else window.addEventListener('resize', onResize);

  let raf = 0, lastTime = performance.now();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - lastTime) / 1000, 1 / 30); lastTime = now;
    stepPieces(dt); stepDust(dt);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  // ---- public controller ------------------------------------------------------
  let pendingImage = null;
  function setSeal(sc) {
    // a custom emblem given as a URL loads asynchronously, then the seal is rebuilt once
    const e = sc.emblem;
    if (e && typeof e === 'object' && typeof e.image === 'string') {
      const img = new Image(); img.crossOrigin = 'anonymous';
      const token = (pendingImage = {});
      img.onload = () => { if (pendingImage === token && seal) { const c2 = { ...sc, emblem: { image: img } }; buildSeal(c2); } };
      img.src = e.image;
      buildSeal({ ...sc, emblem: 'none' });
      return;
    }
    buildSeal(sc);
  }

  function dispose() {
    cancelAnimationFrame(raf);
    if (activeTimeline) activeTimeline.kill();
    dom.removeEventListener('pointermove', onMove);
    dom.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    if (ro) ro.disconnect(); else window.removeEventListener('resize', onResize);
    clearPieces(); clearDust(); disposeSeal();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    owned.forEach((t) => t.dispose());
    renderer.dispose();
    if (dom.parentNode === mount) mount.removeChild(dom);
    mount.style.cursor = '';
  }

  return { open: openSeal, replay, getStage: () => animState, setSeal, dispose };
}

// ============================================================================
//  REACT COMPONENT
// ============================================================================

const WaxSealEnvelope = forwardRef(function WaxSealEnvelope(
  { seal, envelope, assets, cameraDistance = 1, interactive = true, autoOpenDelay = null, reducedMotion, onStageChange, onOpen, className, style },
  ref
) {
  const mountRef = useRef(null);
  const ctrlRef = useRef(null);

  const env = {
    width: clamp(envelope && typeof envelope.width === 'number' ? envelope.width : 4.2, 2, 8),
    height: clamp(envelope && typeof envelope.height === 'number' ? envelope.height : 2.85, 1.5, 6),
    thickness: clamp(envelope && typeof envelope.thickness === 'number' ? envelope.thickness : 0.16, 0.06, 0.4),
    centerY: clamp(envelope && typeof envelope.centerY === 'number' ? envelope.centerY : 0.24, -1, 1),
  };
  const camDist = clamp(typeof cameraDistance === 'number' ? cameraDistance : 1, 0.6, 2);
  const prefersReduced = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  const reduced = reducedMotion !== undefined ? !!reducedMotion : prefersReduced;
  const sc = resolveSeal(seal);

  // values read every frame by the scene
  const liveRef = useRef(null);
  if (!liveRef.current) liveRef.current = {};
  const live = liveRef.current;
  live.seal = sc; live.interactive = interactive; live.reducedMotion = reduced; live.onStage = onStageChange; live.onOpen = onOpen;

  const a = assets || {};
  const buildKey = JSON.stringify([env, camDist]);
  const emblemKey = typeof sc.emblem === 'string' ? sc.emblem : (sc.emblem && typeof sc.emblem.image === 'string' ? sc.emblem.image : 'custom');
  const sealKey = JSON.stringify([sc.type, typeof sc.color === 'object' ? sc.color : sc.color, emblemKey, sc.monogram, sc.size, sc.tilt, sc.offset, sc.gloss, sc.relief, sc.seed, sc.pieces, sc.emblemScale, sc.openStyle, sc.dustCount, sc.dustDuration, sc.dustDrift]);

  // (re)build the whole scene only when the envelope / assets / camera change
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const ctrl = createWaxSealScene(mount, { envelope: env, cameraDistance: camDist, assets: a }, live);
    ctrl.setSeal(live.seal);
    ctrlRef.current = ctrl;
    let timer;
    if (autoOpenDelay !== null && autoOpenDelay !== undefined) timer = setTimeout(() => ctrl.open(), autoOpenDelay);
    if (live.onStage) live.onStage('rest');
    return () => { clearTimeout(timer); ctrl.dispose(); ctrlRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildKey, a.body, a.flap, a.card]);

  // changing the seal only rebuilds the seal
  useEffect(() => {
    if (ctrlRef.current) ctrlRef.current.setSeal(live.seal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sealKey, typeof sc.emblem === 'object' ? sc.emblem : null]);

  useImperativeHandle(ref, () => ({
    open: () => ctrlRef.current && ctrlRef.current.open(),
    replay: () => ctrlRef.current && ctrlRef.current.replay(),
    getStage: () => (ctrlRef.current ? ctrlRef.current.getStage() : 'rest'),
  }), []);

  return (
    <div
      ref={mountRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', touchAction: 'manipulation', userSelect: 'none', ...style }}
      aria-label="Interactive 3D invitation envelope sealed with wax"
    />
  );
});

export default WaxSealEnvelope;

// ============================================================================
//  SealPicker — type tabs, colour swatches, emblem chips, monogram box
// ============================================================================
export const SEAL_TYPE_LIST = Object.keys(SEAL_TYPES).map((id) => ({ id, label: SEAL_TYPES[id].label }));

/**
 * value:    { type, color, emblem, monogram }   (same shape as WaxSealEnvelope's `seal`)
 * onChange: (nextValue) => void                  (switching type resets colour + emblem to that type's first options)
 */
export function SealPicker({ value, onChange, style, className }) {
  const v = value || {};
  const type = SEAL_TYPES[v.type] ? v.type : 'classic';
  const spec = SEAL_TYPES[type];
  const curColor = typeof v.color === 'string' ? v.color : typeof v.color === 'number' ? spec.colors[v.color] && spec.colors[v.color].name : spec.colors[0].name;
  const curEmblem = v.emblem === undefined ? spec.defaultEmblem : v.emblem;
  const set = (patch) => onChange && onChange({ ...v, type, ...patch });
  const pill = (on) => ({ padding: '7px 12px', borderRadius: 999, border: '1px solid ' + (on ? '#e6bd64' : 'rgba(255,255,255,.25)'), background: on ? 'rgba(230,189,100,.18)' : 'transparent', color: 'inherit', cursor: 'pointer', font: 'inherit', fontSize: 12 });
  const label = { fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', opacity: 0.65, margin: '14px 0 6px' };
  return (
    <div className={className} style={{ display: 'block', ...style }}>
      <div style={{ ...label, marginTop: 0 }}>Seal</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {SEAL_TYPE_LIST.map((t) => (
          <button key={t.id} type="button" style={pill(t.id === type)}
            onClick={() => onChange && onChange({ ...v, type: t.id, color: SEAL_TYPES[t.id].colors[0].name, emblem: SEAL_TYPES[t.id].defaultEmblem })}>{t.label}</button>
        ))}
      </div>
      <div style={label}>Colour — {curColor}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {spec.colors.map((c) => (
          <button key={c.name} type="button" title={c.name} aria-label={c.name} onClick={() => set({ color: c.name })}
            style={{ width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', background: c.base, border: c.name === curColor ? '2px solid #e6bd64' : '2px solid rgba(255,255,255,.3)', boxShadow: 'inset 0 -4px 6px rgba(0,0,0,.28), inset 0 2px 3px rgba(255,255,255,.35)' }} />
        ))}
      </div>
      <div style={label}>Emblem</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {spec.emblems.map((e) => (
          <button key={e} type="button" style={pill(e === curEmblem)} onClick={() => set({ emblem: e })}>{EMBLEM_LABELS[e]}</button>
        ))}
      </div>
      {curEmblem === 'monogram' && (
        <>
          <div style={label}>Monogram (1–3 characters)</div>
          <input value={v.monogram === undefined ? 'AB' : v.monogram} maxLength={3} onChange={(e) => set({ monogram: e.target.value })}
            style={{ width: 90, padding: '7px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,.3)', background: 'transparent', color: 'inherit', font: 'inherit', fontSize: 16 }} />
        </>
      )}
    </div>
  );
}

export { SEAL_TYPES, EMBLEM_LABELS };
