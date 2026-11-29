"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import type { EnvelopeTheme, SurfacePattern, flapMotif } from "@/src/envelopes/theme";
import { paintMotif, makeMotifBump } from "./textures/motif";
import { FLAP_SHAPES, type flapShapeId } from "@/src/envelopes/flapShapes";

import{
  W, H, FLAP_H, POCKET_TIP, FLAP_SEG, BACK_DEPTH, Z_LETTER, Z_POCKET,
  POCKET_DEPTH, Z_FRONT, Z_FLAP_CLOSED, Z_FLAP_OPEN, LW, LH, LETTER_Y0 ,
} from "./constants";
import { type Progress, clamp01, smooth, shadeHex } from "./math";
import {
  slotText,
  type CardSpec,
  type CardTexts,
  type SlotFont,
  type CardLayer
} from "@/src/cards/spec";
import type { ClosureDesign } from "@/src/lib/projectsClient";



const SLOT_FONTS  : Record<SlotFont , string> = {
  serif : 'Georgia, "Times New Roman" , serif',
  script : '"Brush Script MT", cursive',
  sans : "system-ui , sans-serif",
}


function loadCanvasImage (src:string) : Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function wrapCanvasText (
  ctx : CanvasRenderingContext2D,
  text : string,
  maxWidth : number,
) {
  const lines : string[] = [];
  let line = "";

  for(const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;

    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  
  if(line) lines.push(line);
  return lines;
}


type LayerTransform = {
  x : number;
  y : number;
  rotation : number;
  scale : number; 
};

function sampleLayerMotion (
  layer : CardLayer,
  seconds : number,
  cardWidth : number,
) : LayerTransform {
  const m = layer.motion;
  const rest = { x : 0 , y : 0 , rotation : 0 , scale : 1 };
  if(m.kind === "none" || seconds < m.delay) return rest;

  const duration = Math.max(m.duration , 0.01);
  const phase = (seconds - m.delay) / duration;

  const progress = m.kind === "rotate" ? phase % 1 : (phase % 2 <= 1 ? phase % 2 : 2 - (phase % 2));

  const offset = ((progress * 2 - 1) * m.amount * cardWidth) / 100;

  switch (m.kind) {
    case "drift" :
      return { ...rest , x : offset}; 
    case "float" :
      return {...rest , y : offset};
    case "sway" :
      return {...rest , rotation : (progress *2 - 1) * m.amount};
    case "pulse" :
      return {...rest , scale: 1 + (progress * m.amount) / 100};
    case "rotate" :
      return {...rest , rotation : progress * 360 };
    default :
      return rest;
  }
}

type CardTextureRenderer = {
  texture : THREE.CanvasTexture;
  redraw : (seconds : number) => void;
};

async function makeCardTexture(spec: CardSpec,texts: CardTexts): Promise<CardTextureRenderer> {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = Math.round(canvas.width / spec.aspect);

  const ctx = canvas.getContext("2d")!;
  if (!ctx) {
    throw new Error("Could not create invitation card canvas");
  }

  const urls = [spec.bg.src, ...spec.layers.map((layer) => layer.src)].filter(
    (src): src is string => !!src,
  );

  const images = new Map<string, HTMLImageElement>();

  await Promise.all(
    urls.map(async (src) => {
      try {
        images.set(src, await loadCanvasImage(src));
      } catch {
        // Continue rendering if an optional image fails to load.
      }
    }),
  );

  function drawBackground() {
    ctx.fillStyle = spec.bg.color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!spec.bg.src) return;

    const bg = images.get(spec.bg.src);
    if (!bg) return;

    const scale = Math.max(canvas.width / bg.width, canvas.height / bg.height);
    const width = bg.width * scale;
    const height = bg.height * scale;

    ctx.drawImage(
      bg,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height,
    );
  }

  function drawLayers(seconds: number) {
    for (const layer of [...spec.layers].sort((a, b) => a.z - b.z)) {
      const image = images.get(layer.src);
      if (!image) continue;

      const width = (canvas.width * layer.w) / 100;
      const height = (width * image.height) / image.width;
      const x = (canvas.width * layer.x) / 100;
      const y = (canvas.height * layer.y) / 100;
      const motion = sampleLayerMotion(layer, seconds, canvas.width);

      ctx.save();
      ctx.translate(x, y);
      // rotate is specified in degrees
      ctx.rotate((layer.rotate * Math.PI) / 180);
      ctx.translate(motion.x, motion.y);

      if (layer.motion.kind === "sway") {
        ctx.translate(0, -height / 2);
        ctx.rotate((motion.rotation * Math.PI) / 180);
        ctx.translate(0, height / 2);
      } else {
        ctx.rotate((motion.rotation * Math.PI) / 180);
      }

      ctx.scale(motion.scale, motion.scale);
      ctx.drawImage(image, -width / 2, -height / 2, width, height);
      ctx.restore();
    }
  }

  function drawSlots() {
    for (const slot of [...spec.slots].sort((a, b) => a.z - b.z)) {
      const value = slotText(slot.key, texts);
      if (!value) continue;

      ctx.save();
      ctx.fillStyle = slot.color;
      ctx.textAlign = slot.align;
      ctx.textBaseline = "middle";
      ctx.font = `${slot.weight} ${
        (slot.size * canvas.width) / 100
      }px ${SLOT_FONTS[slot.font]}`;

      const text = slot.upper ? value.toUpperCase() : value;
      const x = (canvas.width * slot.x) / 100;
      const centerY = (canvas.height * slot.y) / 100;
      const maxWidth = (canvas.width * slot.w) / 100;
      const fontSize = (slot.size * canvas.width) / 100;
      const lines = wrapCanvasText(ctx, text, maxWidth);

      lines.forEach((line, index) => {
        const y =
          centerY + (index - (lines.length - 1) / 2) * fontSize * 1.15;
        ctx.fillText(line, x, y);
      });

      ctx.restore();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;

  function redraw(seconds: number) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawLayers(seconds);
    drawSlots();
    texture.needsUpdate = true;
  }

  // Paint a complete card before it is shown.
  redraw(0);

  return { texture, redraw };
}
export interface LetterContent {
  guest: string;
  title: string;
  date: string; // already formatted for display
  location: string;
  note: string;
  blank?: boolean;
}


/* ---------------- textures ---------------- */

function grain(g: CanvasRenderingContext2D, size: number) {
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(60,40,20,0.05)";
    g.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1);
  }
}

function paintPattern(g: CanvasRenderingContext2D, size: number, p: SurfacePattern, onLate: () => void) {
  if (p.kind === "none") return;
  const step = size / p.tiles;
  g.globalAlpha = p.opacity;
  g.fillStyle = p.color;
  g.strokeStyle = p.color;
  g.lineWidth = Math.max(1, step * 0.06);

  if (p.kind === "dots") {
    for (let row = 0, y = step / 2; y < size; y += step, row++) {
      for (let x = step / 2 + (row % 2) * (step / 2); x < size; x += step) {
        g.beginPath();
        g.arc(x, y, step * 0.1, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (p.kind === "stripes") {
    for (let x = 0; x < size; x += step) g.fillRect(x, 0, step / 2, size);
  } else if (p.kind === "diamonds") {
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        g.beginPath();
        g.moveTo(x + step / 2, y);
        g.lineTo(x + step, y + step / 2);
        g.lineTo(x + step / 2, y + step);
        g.lineTo(x, y + step / 2);
        g.closePath();
        g.stroke();
      }
    }
  } else if (p.kind === "image" && p.src) {
    const img = new Image();
    img.onload = () => {
      g.save();
      g.globalCompositeOperation = p.blend ?? "multiply";
      g.globalAlpha = p.opacity;
      const w = size / p.tiles;
      const h = w * (img.height / img.width);

      for (let y = 0 ; y < size; y += h) {
        for ( let x = 0 ; x < size ;x += w) g.drawImage(img , x , y, w, h);
      }
      g.restore();
      onLate();
    };
    img.onerror = () => onLate();
    img.src = p.src;
  }
  g.globalAlpha = 1;
}

function makeSurface(base: string, p: SurfacePattern, border?: string, aspect = 1, motif?: flapMotif): THREE.CanvasTexture {
  const size = 2048;
  const height = Math.round(size * aspect);
  const c = document.createElement("canvas");
  c.width = size;
  c.height = height;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, size, c.height);
  if (border) {
      const m = size * 0.05;
      g.fillStyle = border;
      g.fillRect(0, 0, size, height);
      g.fillStyle = base;
      g.fillRect(m, m, size - 2 * m, height - 2 * m);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  const finish = () => {
    grain(g,size);
    const shade = g.createLinearGradient(0,0,0,height);
    shade.addColorStop(0,"rgba(255,255,255,0.07)");
    shade.addColorStop(0,"rgba(0,0,0,0.16)");
    g.fillStyle = shade;
    g.fillRect( 0, 0, size , height);
    g.strokeStyle = "rgba(0,0,0,0.3)";
    g.lineWidth = size * 0.012;
    g.strokeRect(0,0,size,height);
    tex.needsUpdate = true;
  };
  let pending = (p.kind === "image" && p.src ? 1 : 0) + (motif ? 1 : 0);
  const done = () => {pending -= 1;
    if (pending <= 0) finish();
  };
  paintPattern(g,size,p,done);
  if (motif) paintMotif(g, size, height, motif, done);
  if ( pending === 0 ) finish();
  return tex;
}


function makeFlapInside(base: string, border: string, p: SurfacePattern, shape: flapShapeId, d = 0.11): THREE.CanvasTexture {
  const size = 2048;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = Math.round((size * FLAP_H) / W);
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, size, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;

  const prof = FLAP_SHAPES[shape];
  const N = 240;
  const pts: [ number, number ][] = [];
  for (let i = 0; i <= N; i++) {
    const t = Math.sin(((i / N) * Math.PI) / 2);
    pts.push([(W / 2) * prof(t) , t]);
  }
  const X = (x : number) => ((x + W / 2) / W) * size;
  const Y = (t : number) => t * c.height;

  const finish = () => {
      g.save();
      g.lineJoin = "round";
      g.lineCap = "butt";
      g.lineWidth = 2 * d * (size / W);
      g.strokeStyle = border;
      g.beginPath();
      g.moveTo(X(-pts[0][0]) , -10);
      pts.forEach(([x,t]) => g.lineTo(X(-x),Y(t)));
      for(let i = pts.length-1; i >= 0 ; i--) g.lineTo(X(pts[i][0]), Y(pts[i][1]));
      g.lineTo(X(pts[0][0]), -10);
      g.stroke();
      g.restore();
      grain(g,size);
      tex.needsUpdate = true;
  };
  
  const late = p.kind === "image" && !!p.src;
  paintPattern(g,size,p,finish);
  if(!late) finish();
  return tex;
}


// function makeEmbossBump(p:SurfacePattern,fallback : THREE.Texture,aspect=1) : THREE.Texture {
//     if (p.kind !== "image" || !p.src || !p.raised) return fallback;
//     const size = 2048;
//     const c = document.createElement("canvas");
//     c.width = size;
//     c.height = Math.round(size * aspect);
//     const g = c.getContext("2d")!;
//     g.fillStyle = "#000";
//     g.fillRect(0,0,size,c.height);
//     const tex = new THREE.CanvasTexture(c);
//     const img = new Image();
//     img.onload= () => {
//         g.filter = "blur(2px)";
//         const w = size / p.tiles;
//         const h = w * (img.height / img.width);
//         for (let y = 0; y < size; y += h) {
//           for (let x = 0; x < size; x += w) g.drawImage(img, x, y, w, h);
//         }
//         tex.needsUpdate = true;
//     };
//     img.src = p.src;
//     return tex;
// }


function makePaperBump(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 190 + Math.random() * 65;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 3);
  return t;
}

function fit(g: CanvasRenderingContext2D, text: string, maxW: number, start: number, font: (s: number) => string) {
  let s = start;
  g.font = font(s);
  while (g.measureText(text).width > maxW && s > 20) {
    s -= 2;
    g.font = font(s);
  }
}

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const t = cur ? `${cur} ${word}` : word;
    if (g.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = t;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

function makeLetterTexture(c: LetterContent, accent: string): THREE.CanvasTexture {
  const CW = 1024;
  const CH = 696;
  const S = 2;
  const cv = document.createElement("canvas");
  cv.width = CW * S;
  cv.height = CH * S;
  const g = cv.getContext("2d")!;
  g.scale(S,S);
  g.fillStyle = "#fffaf0";
  g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = `rgba(120,100,70,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * CW, Math.random() * CH, 1 + Math.random() * 3, 1);
  }
  if(c.blank) {
    const blankTex = new THREE.CanvasTexture(cv);
    blankTex.colorSpace = THREE.SRGBColorSpace;
    blankTex.anisotropy = 4;
    return blankTex; 
  }
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.strokeRect(36, 36, CW - 72, CH - 72);
  g.lineWidth = 1;
  g.strokeRect(48, 48, CW - 96, CH - 96);

  g.textAlign = "center";
  g.textBaseline = "alphabetic";

  g.fillStyle = "#6b5a3a";
  g.font = "italic bold 40px Georgia, serif";
  g.fillText(c.guest ? `${c.guest}, you’re invited` : "You’re invited", CW / 2, 140);

  g.fillStyle = "#2b2118";
  fit(g, c.title, CW - 180, 80, (s) => `bold ${s}px Georgia, serif`);
  g.fillText(c.title, CW / 2, 262);

  g.fillStyle = accent;
  g.fillRect(CW / 2 - 60, 300, 120, 3);

  g.fillStyle = "#2b2118";
  g.font = "bold 38px Georgia, serif";
  g.fillText(c.date, CW / 2, 380);
  if (c.location) g.fillText(c.location, CW / 2, 430);

  if (c.note) {
    g.font = "italic bold 32px Georgia, serif";
    g.fillStyle = "#2b2118";
    wrap(g, c.note, CW - 220).forEach((line, i) => g.fillText(line, CW / 2, 510 + i * 40));
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ---------------- wax seal ---------------- */

const SEAL_R = 0.36;
const UVR = SEAL_R * 1.15;
const RINGS = 40;
const SEGS = 128;

type SealShape = "classic" | "heart" | "butterfly" | "lotus" ;
const OUTLINE_SAMPLE = 720;
const TAU = Math.PI * 2;

function smoothCircular(values : Float32Array , sigma : number){
  const n = values.length;
  const radius = Math.ceil(sigma * 3);
  const output = new Float32Array(n);
  const weights : number[] = [];
  let total = 0;

  for(let i = -radius ; i <= radius ; i++) {
    const weight = Math.exp(-(i*i) / (2 * sigma * sigma));
    weights.push(weight);
    total+= weight;
  }

  for(let i = 0; i < n ; i++){
    let value = 0;
    for(let j = -radius ; j <= radius ; j++){
      value+=values[(i + j + n * 4) % n] * weights[j + radius];
    }
    output[i] = value/total;    
  }

  return output;
}

function rayPolygon(
  points : Array<[number, number]>,
  originX : number,
  originY : number,
  angle : number,
) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let furthest = 0;

  for(let i = 0 ; i < points.length; i++) {
    const [x1 , y1] = points[i];
    const [x2 , y2] = points[(i + 1) % points.length];
    const edgeX = x2 - x1;
    const edgeY = y2 - y1;
    const denominator = dx * edgeY - dy * edgeX;
    
    if(Math.abs(denominator) < 1e-9) continue;

    const distance = ((x1 -originX) * edgeY - (y1 - originY) * edgeX) / denominator;
    const edgePosition = ((x1 - originX) * dy - (y1 - originY) * dx) / denominator;

    if( distance > 0 && edgePosition >= 0 && edgePosition <= 1) {
      furthest = Math.max(furthest , distance);
    }
  }
  return furthest;
}

function ellapseContains(
  x : number,
  y : number,
  cx : number,
  cy : number,
  rx : number,
  ry : number,
  rotation : number,
) {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const px = x - cx;
  const py = y - cy;
  const u = px * cos + py * sin;
  const v = -px * sin + py * cos;
  
  return (u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1;
} 

function profile(rn: number): number {
  const edge = smooth(clamp01((1 - rn) / 0.12));
  const rim = Math.exp(-(((rn - 0.72) / 0.06) ** 2)) * 0.04;
  return 0.09 * edge + rim;
}

const CUTS = [0.3, 2.3, 4.2];

type SealPiece = { geo: THREE.BufferGeometry; centroid: THREE.Vector3 };

function buildSealPieces(outline : SealOutline): SealPiece[] {
  const count = (RINGS + 1) * SEGS;
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  for (let j = 0; j <= RINGS; j++) {
    const rn = j / RINGS;
    for (let i = 0; i < SEGS; i++) {
      const a = (i / SEGS) * Math.PI * 2;
      const outlineIndex =
        Math.round((i / SEGS) * OUTLINE_SAMPLE) % OUTLINE_SAMPLE;
      const outlineRadius = rn * outline.r[outlineIndex];

      const x =
        (outline.ox + outlineRadius * Math.cos(a) - outline.cx) *
        (SEAL_R / outline.half);

      const y =
        (outline.oy + outlineRadius * Math.sin(a) - outline.cy) *
        (SEAL_R / outline.half);
      const k = j * SEGS + i;    
      pos[k * 3] = x;
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = profile(rn);
      uv[k * 2] = 0.5 + x / (2 * UVR);
      uv[k * 2 + 1] = 0.5 + y / (2 * UVR);
    }
  }
  const idx: number[] = [];
  for (let j = 1; j <= RINGS; j++) {
    for (let i = 0; i < SEGS; i++) {
      const i2 = (i + 1) % SEGS;
      const a = (j - 1) * SEGS + i;
      const b = (j - 1) * SEGS + i2;
      const c = j * SEGS + i;
      const d = j * SEGS + i2;
      idx.push(a, c, b, b, c, d);
    }
  }
  const full = new THREE.BufferGeometry();
  full.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  full.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  full.setIndex(idx);
  full.computeVertexNormals();
  const nor = full.getAttribute("normal").array as Float32Array;

  const groups: number[][] = [[], [], []];
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]];
    const cx = (pos[v[0] * 3] + pos[v[1] * 3] + pos[v[2] * 3]) / 3;
    const cy = (pos[v[0] * 3 + 1] + pos[v[1] * 3 + 1] + pos[v[2] * 3 + 1]) / 3;
    const ang = Math.atan2(cy, cx);
    const rc = Math.hypot(cx, cy) / SEAL_R;
    const aj = ang + 0.12 * Math.sin(rc * 16 + ang * 3);
    const twoPi = Math.PI * 2;
    const rel = (((aj - CUTS[0]) % twoPi) + twoPi) % twoPi;
    const s = rel >= CUTS[2] - CUTS[0] ? 2 : rel >= CUTS[1] - CUTS[0] ? 1 : 0;
    groups[s].push(...v);
  }

  return groups.map((g) => {
    const n = g.length;
    const p = new Float32Array(n * 3);
    const nm = new Float32Array(n * 3);
    const u = new Float32Array(n * 2);
    const centroid = new THREE.Vector3();
    g.forEach((vi, k) => {
      p[k * 3] = pos[vi * 3];
      p[k * 3 + 1] = pos[vi * 3 + 1];
      p[k * 3 + 2] = pos[vi * 3 + 2];
      nm[k * 3] = nor[vi * 3];
      nm[k * 3 + 1] = nor[vi * 3 + 1];
      nm[k * 3 + 2] = nor[vi * 3 + 2];
      u[k * 2] = uv[vi * 2];
      u[k * 2 + 1] = uv[vi * 2 + 1];
      centroid.x += p[k * 3];
      centroid.y += p[k * 3 + 1];
      centroid.z += p[k * 3 + 2];
    });
    centroid.divideScalar(n);
    for (let k = 0; k < n; k++) {
      p[k * 3] -= centroid.x;
      p[k * 3 + 1] -= centroid.y;
      p[k * 3 + 2] -= centroid.z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nm, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(u, 2));
    return { geo, centroid };
  });
}

type SealOutline = {
  r : Float32Array,
  ox : number,
  oy : number;
  cx : number;
  cy : number;
  half : number;
}

function buildSealOutline(shape : SealShape) : SealOutline {
  const radii = new Float32Array(OUTLINE_SAMPLE);
  let originX = 0;
  let originY = 0;

  if(shape === "classic") {
    radii.fill(1);
  } else if (shape === "lotus") {
    const petals = 12;
    for (let i = 0 ; i < OUTLINE_SAMPLE ; i++) {
      const phase = (((i / OUTLINE_SAMPLE) * petals) % 1);
      const petal = Math.pow(Math.sin(Math.PI*phase) , 0.85);
      radii[i] = 0.77 + 0.22 * petal;
    }
    radii.set(smoothCircular(radii , 2.5));
  } else if(shape === "heart") {
    const points : Array<[number , number]> = [];

    for(let i = 0; i < 400 ; i++) {
      const t = (i / 400) * TAU;
      points.push([
        (16 * Math.pow(Math.sin(t) , 3)) / 17,
        (13 * Math.cos(t) - 
        5 * Math.cos(2 * t) - 
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)) / 17,
      ]);
    }
    let areaTwice = 0;
    let centroidXTimesSixArea = 0;
    let centroidYTimesSixArea = 0;

    for(let i = 0 ; i < points.length ; i++) {
      const p = points[i];
      const q = points[(i + 1) % points.length];
      const cross = p[0] *q[1] - q[0] * p[1];

      areaTwice += cross;
      centroidXTimesSixArea += (p[0] + q[0]) * cross;
      centroidYTimesSixArea += (p[1] + q[1]) * cross;
    }

    const area = areaTwice / 2;
    originX = centroidXTimesSixArea / (6 * area);
    originY = centroidYTimesSixArea / (6 * area);

    for (let i = 0 ; i < OUTLINE_SAMPLE ; i++){
      const angle = (i / OUTLINE_SAMPLE) * TAU;
      radii[i] = rayPolygon(points , originX , originY , angle);
    }
    radii.set(smoothCircular(radii , 2));
  } else {
    const inside = ( x : number , y : number) => 
      ellapseContains(x , y , 0.49 , 0.31 , 0.52 , 0.38 , 0.48) || 
      ellapseContains(x , y , -0.49 , 0.31 , 0.52 , 0.38 , -0.48) ||
      ellapseContains(x , y , 0.37 , -0.4 , 0.37 , 0.3 , -0.4) || 
      ellapseContains(x , y , -0.37 , -0.4 , 0.37 , 0.3 , 0.4) ||
      ellapseContains(x , y , 0 , -0.1 , 0.1 , 0.4 , 0);

    for (let i = 0 ; i < OUTLINE_SAMPLE ; i++) {
      const angle = (i / OUTLINE_SAMPLE) * TAU;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      let lastInside = 0;

      for(let distance = 0 ; distance < 1.6 ; distance += 0.004) {
        if(inside(dx * distance , dy * distance)) {
          lastInside = distance;
        } else if(distance - lastInside > 0.07) {
          break;
        } 
      }

      radii[i] = lastInside;
    }
    radii.set(smoothCircular(radii, 5));
  }

  const maxRadius = Math.max(...radii);
  for (let i = 0 ; i < OUTLINE_SAMPLE ; i++) radii[i] /= maxRadius;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0 ; i < OUTLINE_SAMPLE ; i++){
    const angle = (i / OUTLINE_SAMPLE) * TAU;
    const x = originX + radii[i] * Math.cos(angle);
    const y = originY + radii[i] * Math.sin(angle);
    
    minX = Math.min(minX , x); 
    maxX = Math.max(maxX , x); 
    minY = Math.min(minY , y); 
    maxY = Math.max(maxY , y); 
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const half = Math.max(maxX - minX , maxY - minY) / 2;

  return { r : radii , ox : originX , oy : originY , cx , cy , half };
}
 // some cokmmplex code 
const EMB_RAISED = '#ffffff';
const EMB_CARVED = '#303030';

function drawHeartPath(
  g: CanvasRenderingContext2D,
  s: number,
  dy: number,
) {
  g.beginPath();
  for (let i = 0; i <= 200; i++) {
    const t = (i / 200) * TAU;
    const x = (16 * Math.pow(Math.sin(t), 3)) / 17 * s;
    const y = ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17) * s + dy;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}
function petal(
  g : CanvasRenderingContext2D,
  len : number,
  w : number,
) {
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(w, len * 0.3, w * 0.9, len * 0.8, 0, len);
  g.bezierCurveTo(-w * 0.9, len * 0.8, -w, len * 0.3, 0, 0); g.closePath();
}
function layer(
  g : CanvasRenderingContext2D,
  draw : (layerContext : CanvasRenderingContext2D ) => void,
) {
  const canvas = document.createElement('canvas');
  canvas.width = g.canvas.width; 
  canvas.height = g.canvas.height;

  const layerContext = canvas.getContext('2d')!; 
  layerContext.setTransform(g.getTransform()); 
  draw(layerContext);

  const transfrom = g.getTransform(); 
  g.setTransform(1, 0, 0, 1, 0, 0); 
  g.drawImage(canvas, 0, 0); 
  g.setTransform(transfrom);
}

function drawEmblemUnit(
  g : CanvasRenderingContext2D,
  id : string,
) {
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
      layer(g, (l) => { l.fillStyle = EMB_RAISED; l.beginPath(); l.arc(0, 0, 0.92, 0, TAU); l.fill(); l.globalCompositeOperation = 'destination-out'; l.beginPath(); l.arc(0.42, 0.14, 0.78, 0, TAU); l.fill(); });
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
      const four = (cx : number , cy : number, s : number) => { g.beginPath(); g.moveTo(cx, cy + s); g.quadraticCurveTo(cx + s * 0.1, cy + s * 0.1, cx + s, cy); g.quadraticCurveTo(cx + s * 0.1, cy - s * 0.1, cx, cy - s); g.quadraticCurveTo(cx - s * 0.1, cy - s * 0.1, cx - s, cy); g.quadraticCurveTo(cx - s * 0.1, cy + s * 0.1, cx, cy + s); g.closePath(); g.fill(); };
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

function emblemCanvas(
  emblem : string,
  size : number,
  fill : string,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  
  const ctx = canvas.getContext("2d");
  if(!ctx) return canvas;

  ctx.translate(size / 2 , size / 2);
  ctx.scale(size * 0.42 , -size * 0.42);
  ctx.fillStyle = fill;
  ctx.strokeStyle = fill;

  drawEmblemUnit(ctx , emblem );

  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = fill;
  ctx.fillRect( -1 , -1 , 2 , 2);
  ctx.globalCompositeOperation = "source-over"
  
  return canvas;
}

function traceSealOutline(
  ctx : CanvasRenderingContext2D,
  outline  : SealOutline,
  size : number,
  scale = 1
) {
  ctx.beginPath();

  for(let i = 0 ; i < OUTLINE_SAMPLE ; i++){
    const angle = (i / OUTLINE_SAMPLE) * TAU;
    const radius = outline.r[i] *scale;
    const x = (outline.ox + radius * Math.cos(angle) - outline.cx) * (SEAL_R / outline.half);
    const y = (outline.oy + radius * Math.sin(angle) - outline.cy) * (SEAL_R / outline.half);

    const px = size * (0.5 + x / (2 * UVR));
    const py = size * (0.5 - y / (2 * UVR));

    if(i === 0) ctx.moveTo(px , py);
    else ctx.lineTo(px , py);
  }
  ctx.closePath();
}



function makeSealTextures(emblem: string, color: string,  metal: boolean , outline : SealOutline) {
    const S = 512;

    const mc = document.createElement("canvas");
    mc.width = mc.height = S;
    const g = mc.getContext("2d")!;
    g.fillStyle = color;
    g.fillRect(0, 0, S, S);
    const grad = g.createRadialGradient(S * 0.38, S * 0.34, 10, S / 2, S / 2, S * 0.55);
    grad.addColorStop(0, "rgba(255,255,255,0.2)");
    grad.addColorStop(1, "rgba(0,0,0,0.3)");
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = "rgba(0,0,0,0.3)";
    g.lineWidth = 10;
    traceSealOutline(g , outline , S , 0.72);
    g.stroke();
    if (metal) {
        g.fillStyle = shadeHex(color, -0.4); 
        traceSealOutline(g , outline , S , 0.72);
        g.fill();
        g.drawImage(emblemCanvas(emblem, S, shadeHex(color, -0.75)), 6, 6); 
        g.drawImage(emblemCanvas(emblem, S, shadeHex(color, 0.18)), 0, 0); 
    } else {
        g.drawImage(emblemCanvas(emblem, S, shadeHex(color, -0.55)), 0, 0);
    }
    const map = new THREE.CanvasTexture(mc);
    map.colorSpace = THREE.SRGBColorSpace;

    const hc = document.createElement("canvas");
    hc.width = hc.height = S;
    const h = hc.getContext("2d")!;
    h.fillStyle = "#000";
    h.fillRect(0, 0, S, S);
    h.fillStyle = "#3a3a3a";
    h.beginPath();
    traceSealOutline(h, outline, S, 0.72);
    h.fill();
    h.strokeStyle = "#fff";
    h.lineWidth = 20;
    h.beginPath();
    traceSealOutline(h, outline, S, 0.72);
    h.stroke();
    h.drawImage(emblemCanvas(emblem, S, "#fff"), 0, 0);
    const height = new THREE.CanvasTexture(hc);
    map.anisotropy = 8;
    height.anisotropy = 8;

    return { map, height };
}


const DISSOLVE_GLSL = `
varying vec3 vLocal;
uniform float uSweep;
uniform vec2 uDir;
uniform float uR;
uniform vec4 uPh;
uniform vec2 uOffset;

float dissolveT(vec3 lp) {
  vec2 p = (lp.xy + uOffset) / uR;
  float s = clamp(dot(p, uDir) * 0.5 + 0.5, 0.0, 1.0);
  float n = 0.5 + 0.25 * sin(p.x * 7.0 + uPh.x) * sin(p.y * 6.0 + uPh.y)
                + 0.15 * sin(p.x * 13.0 - p.y * 11.0 + uPh.z)
                + 0.10 * sin(p.x * 21.0 + p.y * 17.0 + uPh.w);
  return s * 0.62 + clamp(n, 0.0, 1.0) * 0.38;
}
`;


type DissolveUniforms = {
  uSweep : { value : number };
  uDir : {value : THREE.Vector2 };
  uOffset : {value : THREE.Vector2 };
  uR : { value : number };
  uPh : { value : THREE.Vector4 }
};

function patchDissolve(
  material : THREE.Material,
  U : DissolveUniforms,
  isDepth : boolean,
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSweep = U.uSweep;
    shader.uniforms.uDir = U.uDir;
    shader.uniforms.uOffset = U.uOffset;
    shader.uniforms.uR = U.uR; 
    shader.uniforms.uPh = U.uPh;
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
}`

function buildDustGeometry(pieces : SealPiece[] , color : string) {
  const count = 2000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const randoms = new Float32Array(count * 4);
  const delays = new Float32Array(count);

  const wax = new THREE.Color(color);
  for(let i = 0; i < count ; i++) {
    const piece = pieces[Math.floor(Math.random() * pieces.length)];
    const attr = piece.geo.getAttribute("position");
    const triangleCount = Math.floor(attr.count / 3);
    const triangle = Math.floor(Math.random() * triangleCount) * 3;

    let u = Math.random();
    let v = Math.random();

    if(u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const w = 1 - u - v;


    const x = piece.centroid.x + attr.getX(triangle) * w + attr.getX(triangle + 1) * u + attr.getX(triangle + 2) * v;
    const y = piece.centroid.y + attr.getY(triangle) * w + attr.getY(triangle + 1) * u + attr.getY(triangle + 2) * v;
    const z = piece.centroid.z + attr.getZ(triangle) * w + attr.getZ(triangle + 1) * u + attr.getZ(triangle + 2) * v;

    const offset = i * 3;
    positions[offset] = x;
    positions[offset + 1] = y;
    positions[offset + 2] = z;

    colors[offset] = wax.r;
    colors[offset + 1] = wax.g;
    colors[offset + 2] = wax.b;

    const randomOffset = i * 4;
    randoms[randomOffset] = Math.random();
    randoms[randomOffset + 1] = Math.random();
    randoms[randomOffset + 2] = Math.random();
    randoms[randomOffset + 3] = Math.random();

    const px = x / SEAL_R;
    const py = y / SEAL_R;
    const front = clamp01(( px * 0.9 + py * 0.1) * 0.5 + 0.5);
    const noise = 0.5 + 0.25 * Math.sin(px * 7 + 0.4) * Math.sin(py * 6 + 1.2) + 0.15 * Math.sin(px * 13 - py * 11 + 2.4) + 0.1 * Math.sin(px * 21 + py * 17 + 3.1);
    delays[i] = front * 0.62 + clamp01(noise) * 0.38
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.BufferAttribute(positions , 3));
  geometry.setAttribute("aColor",new THREE.BufferAttribute(colors , 3));
  geometry.setAttribute("aRand",new THREE.BufferAttribute(randoms , 4));
  geometry.setAttribute("aT",new THREE.BufferAttribute(delays , 1));

  return geometry;
}



function Seal({ P, color, emblem, metal, shape , onOpen }: { P: React.RefObject<Progress>; color: string; emblem: string; metal: boolean; shape : "classic" | "heart" | "butterfly" | "lotus" ; onOpen: () => void; }) {
    const outline = useMemo(() => buildSealOutline(shape), [shape]);
    const pieces = useMemo(() => buildSealPieces(outline), [outline]);
    const tex = useMemo(
      () => makeSealTextures(emblem, color, metal, outline),
      [emblem, color, metal, outline],
    );
    const refs = useRef<(THREE.Mesh | null)[]>([]);

    const dustGeometry = useMemo(
      () => buildDustGeometry(pieces, color),
      [pieces , color],
    );

    const dustMaterialRef = useRef<THREE.ShaderMaterial>(null);
    const dustStart = useRef<number | null>(null);
    const dissolveUniforms = useRef({
      uSweep : {value : -1},
      uDir : { value : new THREE.Vector2(0.9 , 0.1) },
      uR : { value : SEAL_R },
      uPh : { value : new THREE.Vector4(0.4 , 1.2 , 2.4 , 3.1) },
    })
    // const [depthMaterials, setDepthMaterials] = useState<THREE.MeshDepthMaterial[]>([]);

    // useEffect(() => {
    //   const materials = pieces.map((piece) => {
    //     const material = new THREE.MeshDepthMaterial({
    //       depthPacking: THREE.RGBADepthPacking,
    //     });

    //     patchDissolve(
    //       material,
    //       {
    //         ...dissolveUniforms.current,
    //         uOffset: {
    //           value: new THREE.Vector2(piece.centroid.x, piece.centroid.y),
    //         },
    //       },
    //       true,
    //     );

    //     return material;
    //   });

    //   setDepthMaterials(materials);

    //   return () => {
    //     materials.forEach((material) => material.dispose());
    //   };
    // }, [pieces]);

    const mats = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);

    useFrame((state) => {
        if(P.current.seal > 0 && dustStart.current === null) {
          dustStart.current = state.clock.elapsedTime;
        }
        if(dustStart.current !== null) {
          const material = dustMaterialRef.current;
          if(material) {
            material.uniforms.uTime.value = state.clock.elapsedTime - dustStart.current;
          }
        }
        const s = P.current.seal;
        if(s > 0) {
          dissolveUniforms.current.uSweep.value = s;
        }
        
    });

    return (
        <group
          position={[0, H / 2 - FLAP_H, Z_FLAP_CLOSED + 0.05]}
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "auto")}
        >
          {pieces.map((pc, i) => (
            <mesh
              key={i}
              ref={(el) => {
                  refs.current[i] = el;
              }}
              geometry={pc.geo}
              position={pc.centroid}
            >
              <meshPhysicalMaterial
                  ref={(mat) => {
                    mats.current[i] = mat;

                    if(mat) {
                      const c = pieces[i].centroid;
                      patchDissolve(
                        mat, {
                          ...dissolveUniforms.current,
                          uOffset : { value : new THREE.Vector2(c.x , c.y) },
                        },
                        false,
                      );
                    }
                  }}
                  map={tex.map}
                  bumpMap={tex.height}
                  bumpScale={metal ? 2.5 : 2}
                  metalness={metal ? 0.9 : 0}
                  roughness={metal ? 0.38 : 0.3}
                  clearcoat={metal ? 0 : 0.85}
                  clearcoatRoughness={0.18}
                  side={THREE.DoubleSide}
                  envMapIntensity={metal ? 1.1 : 1}
                  transparent
              />
            </mesh>
          ))}
        <points
          geometry={dustGeometry}
          frustumCulled={false}
        >
          <shaderMaterial
            ref = {dustMaterialRef}
            vertexShader={DUST_VERT}
            fragmentShader={DUST_FRAG}
            transparent
            depthWrite={false}
            uniforms={{
              uTime : { value : -1 },
              uSweepDur : { value : 0.9 },
              uLife : { value : 3.2 },
              uDrift : { value : 1 },
              uScale : { value : 900 },
              uSize : { value : 0.026 },
              uWind : { value : new THREE.Vector3(0.85 , 0.55 , 0.35) },
            }}
          />
        </points>
      </group>
    );
}


function Tape({
  P,
  color,
  shape,
  onOpen,
} : {
  P : React.RefObject<Progress>;
  color : string;
  shape : flapShapeId;
  onOpen : () => void;
}) {
  const length = 1.15;
  const width = 0.4;
  const columns = 13;
  const rows = 72;
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(columns * rows * 3);
    const uvs = new Float32Array(columns * rows * 2);
    const indicies : number[] = [];

    for(let row = 0 ; row < rows ; row++) {
      for(let col = 0 ; col < columns ; col++) {
        const i = row * columns + col;
        uvs[i * 2] = col / (columns - 1);
        uvs[i * 2 + 1] = row / (rows - 1);
      }
    }

    for(let row = 0 ; row < rows - 1 ; row++) {
      for(let col = 0 ; col < columns - 1 ; col++) {
        const a = row * columns + col;
        const b = a + 1;
        const c = a + columns;
        const d = c + 1;
        
        indicies.push(a,c,b,b,c,d)
      }
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions , 3));
    geo.setAttribute("uv" , new THREE.BufferAttribute(uvs , 2));
    geo.setIndex(indicies);

    return geo;
  },[]);

  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const tapeTexture = useMemo(() => {
    const canvas= document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if(!ctx) throw new Error("Couldnot create Tape Texture");

    ctx.fillStyle = "#fff";
    ctx.fillRect(0,0,canvas.width , canvas.height);

    const shine = ctx.createLinearGradient(0,0,canvas.width,0);
    shine.addColorStop(0, "rgba(255,255,255,0.55)");
    shine.addColorStop(0.12, "rgba(255,255,255,0.05)");
    shine.addColorStop(0.55, "rgba(0,0,0,0.12)");
    shine.addColorStop(0.9, "rgba(255,255,255,0.08)");
    shine.addColorStop(1, "rgba(255,255,255,0.5)");
    ctx.fillStyle = shine;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillRect(0,0,2,canvas.height);
    ctx.fillRect(canvas.width - 2 , 0 , 2 , canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  } , [])

  useEffect(() => {
    return () => tapeTexture.dispose();
  },[tapeTexture]);

  const lastProgress = useRef(-1);

  useFrame(() => {
    const progress = clamp01(P.current.seal);
    if(Math.abs(progress - lastProgress.current) < 0.001) return;
    lastProgress.current = progress;

    const positions = geometry.getAttribute("position") as THREE.BufferAttribute;
    const flapProfile = FLAP_SHAPES[shape];

    function flapEdgeY(x : number){
      const target = Math.min( 1,Math.abs(x) / (W / 2));
      let low = 0;
      let high = 1;
      
      for(let i = 0  ; i < 20 ; i++) {
        const mid = (low + high) / 2;
        if(flapProfile(mid) > target) low = mid;
        else high = mid;
      }

      return H/2 - (( low + high ) / 2) * FLAP_H;                                                                   
    }

    const peelFront = -length/2 + progress * (length + 0.24);
    const curlRadius = 0.085;
    const maxCurl = 2.25;
    const curlLength = curlRadius * maxCurl;

    for(let row = 0 ; row < rows ; row++){
      const xBase = (row / (rows - 1) - 0.5) * length;
      const edgeY = flapEdgeY(xBase);

      for(let col = 0; col < columns ; col++){
        const across = (col / (columns - 1) - 0.5) * width;
        const yBase = edgeY + across;
        const distance = Math.max(0 , peelFront - xBase);
        const curled =  Math.min(distance , curlLength);
        const angle = curled / curlRadius;
        const extra = Math.max(0 , distance - curlLength);
        
        const pullBack = curlRadius * Math.sin(angle) + extra * Math.cos(maxCurl);
        const lift = curlRadius * (1 - Math.cos(angle)) + extra * Math.sin(maxCurl);
        
        const twist = (across / (width / 2)) * Math.sin(progress * Math.PI) * 0.025;
        const x = xBase - pullBack;
        const y = yBase + twist;
        const zBase = Z_FRONT + (Z_FLAP_CLOSED - Z_FRONT) * smooth(clamp01((yBase - edgeY + 0.025) / 0.05)) + 0.008;
        
        positions.setXYZ(
          row * columns + col,
          x,
          y,
          zBase + lift + twist * 0.35,
        );
      }
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();

    if(materialRef.current){
      materialRef.current.opacity = 0.78 * ( 1 - smooth(clamp01((progress - 0.88) / 0.12)));
    }
  });

  return(
    <mesh
      geometry={geometry}
      frustumCulled={false}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <meshPhysicalMaterial
        ref={materialRef}
        color={color}
        transparent
        opacity={0.78}
        roughness={0.18}
        clearcoat={0.9}
        clearcoatRoughness={0.08}
        side={THREE.DoubleSide}
        depthWrite={false}
        map={tapeTexture}
      />
    </mesh>
  )
}

/* ---------------- flap ---------------- */

function Flap({
  P,
  outside,
  inside,
  shape,
  bump,
  outsideBump
}: {
  P: React.RefObject<Progress>;
  outside: THREE.Texture;
  inside: THREE.Texture;
  shape: flapShapeId;
  bump: THREE.Texture;
  outsideBump: THREE.Texture;
}) {
  const geo = useMemo(() => new THREE.PlaneGeometry(W, FLAP_H, 1, FLAP_SEG), []);
  const ts = useMemo(() => Array.from({ length : FLAP_SEG + 1 }, (_ , i) => Math.sin(((i / FLAP_SEG) * Math.PI) / 2)),[]);
  const hinge = useRef<THREE.Group>(null);
  const front = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const g = front.current?.geometry;
    if (!g) return;
    const f = P.current.flap;
    const angle = f * Math.PI * 0.985;
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const prof = FLAP_SHAPES[shape];
    let y = 0;
    let z = 0;
    for (let i = 0; i <= FLAP_SEG; i++) {
      const t = ts[i];
      const a = angle * (1 + 0.15 * t * Math.sin(angle));
      const half = (W / 2) * prof(t)
      pos.setXYZ(i * 2, -half, y, z);
      pos.setXYZ(i * 2 + 1, half, y, z);
      uv.setXY(i * 2, 0.5 - half / W, 1 - t);
      uv.setXY(i * 2 + 1, 0.5 + half / W, 1 - t);
      const dy = FLAP_H * ((ts[i + 1] ?? 1) - t);
      y -= Math.cos(a) * dy;
      z += Math.sin(a) * dy;
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;
    g.computeVertexNormals();
   
    if (hinge.current) {
      hinge.current.position.z = THREE.MathUtils.lerp(
        Z_FLAP_CLOSED,
        Z_FLAP_OPEN,
        smooth(clamp01((f - 0.35) / 0.5)),
      );
    }
  });

  return (
    <group ref={hinge} position={[0, H / 2, Z_FLAP_CLOSED]}>
      <mesh ref={front} geometry={geo}  castShadow receiveShadow>
        <meshStandardMaterial map={outside} roughness={0.85} bumpMap={outsideBump} bumpScale={3} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={geo}>
        <meshStandardMaterial map={inside} roughness={0.85} bumpMap={bump} bumpScale={0.6} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

// soft shadow the closed flap throws onto the pocket; fades as the flap lifts
function FlapShadow({ P, shape }: { P: React.RefObject<Progress>; shape: flapShapeId }) {
  const geo = useMemo(() => {
    const prof = FLAP_SHAPES[shape];
    const N = 48;
    const right: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const t = Math.sin(((i / N) * Math.PI) / 2);
      right.push([Math.max(0, (W / 2) * prof(t) - 0.1), H / 2 - 0.02 - t * (FLAP_H - 0.02)]);
    }
    const s = new THREE.Shape();
    s.moveTo(-right[0][0], right[0][1]);
    right.forEach(([x, y]) => s.lineTo(x, y));
    for (let i = right.length - 1; i >= 0; i--) s.lineTo(-right[i][0], right[i][1]);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, [shape]);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const layers = [
    { dx: 0.03, dy: -0.05, a: 0.16 },
    { dx: 0.06, dy: -0.1, a: 0.12 },
    { dx: 0.1, dy: -0.17, a: 0.08 },
  ];

  useFrame(() => {
    const k = 1 - clamp01(P.current.flap * 2.2);
    mats.current.forEach((m, i) => {
      if (m) m.opacity = layers[i].a * k;
    });
  });

  return (
    <group position={[0, 0, Z_FRONT + 0.008]}>
      {layers.map((l, i) => (
        <mesh key={i} geometry={geo} position={[l.dx, l.dy, 0]}>
          <meshBasicMaterial
            ref={(el) => {
              mats.current[i] = el;
            }}
            color="#000"
            transparent
            opacity={l.a}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------- letter ---------------- */

function Letter({
  P,
  map,
  aspect,
  open,
}: {
  P: React.RefObject<Progress>;
  map: THREE.Texture;
  bump: THREE.Texture;
  aspect: number;
  open: boolean;
}) {
  const paper = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);

  const paperWidth = Math.min(LW , (H - 0.12)  * aspect * 2 , W - 0.12);
  const fullHeight = paperWidth / aspect;
  const halfHeight = fullHeight / 2;

  const bottomGeometry = useMemo(
    () => makeHalfGeometry(paperWidth , halfHeight , 0),
    [paperWidth, halfHeight],
  );

  const topGeometry = useMemo(
    () =>  makeHalfGeometry(paperWidth , halfHeight , 0.5),
    [paperWidth , halfHeight],
  );

  useEffect(() => {
    const group = hinge.current;
    if(!group) return;

    gsap.to(group.rotation , {
      x: open ? 0 : Math.PI,
      duration : open ? 0.8 : 0,
      ease : "power2.inOut",
      overwrite:true,
    });
  },[open]);

  useFrame(() => {
    const group = paper.current;
    if(!group) return;

    const u = P.current.pull;

    const clearY = H / 2 + halfHeight + 0.12;
    const extract = smooth(clamp01(u / 0.68));
    const raisedY = THREE.MathUtils.lerp(
      halfHeight/2,
      clearY,
      extract,
    );

    const bringForward = smooth(clamp01((u - 0.68) / 0.17));
    const z = Z_LETTER + 1.55 * bringForward;

    const settle = smooth(clamp01((u - 0.85) / 0.15));
    const y = THREE.MathUtils.lerp(raisedY ,0.3 , settle);

    group.position.set(0 , y , z);
    group.rotation.set(-0.06 * bringForward , 0 , 0);
  });

  return (
    <group ref={paper} position={[0 , LETTER_Y0 , Z_LETTER]} >
      <mesh
        geometry={bottomGeometry}
        position={[0, -halfHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshBasicMaterial map={map} side={THREE.DoubleSide} />
      </mesh>

      <group ref={hinge} position={[0 , 0 , 0]} rotation={[Math.PI , 0 , 0]} >
        <mesh
          geometry={topGeometry}
          position={[0, halfHeight / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshBasicMaterial map={map} side={THREE.DoubleSide} />
        </mesh>

        <mesh
          position={[ 0 , halfHeight / 2 , -0.002]}
          rotation={[0 , Math.PI , 0]}
        >
          <planeGeometry args={[paperWidth , halfHeight]} />
          <meshStandardMaterial
            color="#fffaf0"
            roughness={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
}

/* ---------------- thick envelope body ---------------- */

function fitUV(g: THREE.BufferGeometry) {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) + W / 2) / W;
    uv[i * 2 + 1] = (p.getY(i) + H / 2) / H;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

function backGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, -H / 2);
  s.lineTo(W / 2, -H / 2);
  s.lineTo(W / 2, H / 2);
  s.lineTo(-W / 2, H / 2);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: BACK_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  fitUV(g);
  return g;
}

function pocketGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, H / 2);
  s.lineTo(0, H / 2 - POCKET_TIP);
  s.lineTo(W / 2, H / 2);
  s.lineTo(W / 2, -H / 2);
  s.lineTo(-W / 2, -H / 2);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: POCKET_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  fitUV(g);
  return g;
}



function makeHalfGeometry(
  width : number,
  height : number,
  vOffset : number,
) {
  const geometry = new THREE.PlaneGeometry(width,height , 8 , 4);
  const uv = geometry.attributes.uv;
  
  for (let i = 0 ; i < uv.count ; i++) {
    uv.setY(i, uv.getY(i) * 0.5 + vOffset);
  } 
  uv.needsUpdate = true;
  return geometry;
}

/* ---------------- scene ---------------- */



function Scene({
  open,
  theme,
  letter,
  accent,
  cardSpec,
  cardTexts,
  waxSeal,
  tapeColor,
  onOpen,
  onOpened,
}: {
  open: boolean;
  theme: EnvelopeTheme;
  letter: LetterContent;
  accent?: string;
  cardSpec?: CardSpec | null;
  cardTexts: CardTexts;
  waxSeal?: WaxSealView;
  tapeColor?: string
  onOpen: () => void;
  onOpened?: () => void;
}) {
    const P = useRef<Progress>({ seal: 0, flap: 0, pull: 0 });
    const rig = useRef<THREE.Group>(null);
    const bump = useMemo(() => makePaperBump(), []);
    const back = useMemo(() => backGeometry(), []);
    const pocket = useMemo(() => pocketGeometry(), []);
    const outside = useMemo(() => makeSurface(theme.paper, theme.paperPattern), [theme]);
    const inside = useMemo(() => makeSurface(theme.liner, theme.linerPattern, theme.paper), [theme]);
    const flapOutside = useMemo(() => makeSurface(theme.flapPaper ?? theme.paper, theme.flapPattern ?? theme.paperPattern, undefined, FLAP_H / W, theme.flapMotif), [theme]);
    const flapBump = useMemo(() => makeMotifBump(theme.flapMotif, 2048, Math.round((2048 * FLAP_H) / W), bump), [theme, bump]);
    const flapInside = useMemo(() => makeFlapInside(theme.liner, theme.paper, theme.linerPattern, theme.flap),[theme]);
    const sealColor = waxSeal?.color ?? (theme.seal.finish === "metal" ? theme.seal.color : accent ?? theme.seal.color);
    const sealEmblem = waxSeal?.emblem ?? theme.seal.emblem;
    const letterTex = useMemo(() => makeLetterTexture(letter, sealColor), [letter, sealColor]);
    const [ loadedCards , setLoadedCards ] = useState<{
      spec : CardSpec;
      renderer : CardTextureRenderer;
    } | null>(null);
    const [ cardOpen , setCardOpen ] = useState(false);
    const [ cardMotionActive , setCardMotionActive ] = useState(false);

    const cardRenderer = loadedCards?.spec === cardSpec ? loadedCards?.renderer : null;

    const cardTex = cardRenderer?.texture ?? null;

    const animationStart = useRef<number | null>(null);
    const lastAnimationFrame = useRef(0);

    useEffect(() => {
      animationStart.current = null;
      lastAnimationFrame.current = 0;
    },[cardMotionActive]);

    useFrame(({ clock }) => {
      if(!cardMotionActive || !cardRenderer) return;

      const now = clock.elapsedTime;
      if(animationStart.current === null)   animationStart.current = now;
      if(now - lastAnimationFrame.current < 1/16)  return;
      lastAnimationFrame.current = now;
      cardRenderer.redraw(now- animationStart.current);
    }) 
    useEffect(() => {
      if(!cardOpen) return;

      const timer = window.setTimeout(() => {
        setCardMotionActive(true);
      },800);

      return () => window.clearTimeout(timer);
    },[cardOpen]);


    useEffect(() => {
      let cancelled = false;
      if(!cardSpec) return;

      void makeCardTexture(cardSpec , cardTexts).then((renderer) => {
        if(cancelled) {
          renderer.texture.dispose();
          return;
        }
        setLoadedCards({ spec : cardSpec , renderer });
      });
      return () => {
        cancelled = true;
      };
    } , [cardSpec,cardTexts]);

    const openedRef = useRef(onOpened);
    useEffect(() => {
        openedRef.current = onOpened;
    });

    useEffect(() => {
        if (!open) return;
        const p = P.current;
        const tl = gsap.timeline({ onComplete: () => openedRef.current?.() });
        tl.to(p, { seal: 1, duration: 0.9, ease: "none" }, 0)
            .addLabel("flap", 0.9)
            .to(p, { flap: 1, duration: 0.9, ease: "power2.inOut" }, "flap")
            .to(p, { pull: 1, duration: 1.5 , ease: "power1.inOut" }, "flap+=0.45")
            .call(() => setCardOpen(true));
        return () => {
            tl.kill();
        };
    }, [open]);

    useFrame(() => {
        const g = rig.current;
        if (!g) return;
        const k = 1 - smooth(clamp01((P.current.pull - 0.5) / 0.5));
        g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -0.2 * k, 0.08);
        g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, 0.22 * k, 0.08);
    });

    return (
        <>
            <Environment resolution={256}>
                <Lightformer form="rect" intensity={4} position={[0, 5, 5]} scale={[10, 4, 1]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={2} position={[-5, 1, 3]} scale={[4, 6, 1]} target={[0, 0, 0]} />
                <color attach="background" args={["#3a352e"]} />
                <Lightformer form="ring" intensity={3} color="#fff1cc" position={[0, 2, 4]} scale={3} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={2.5} color="#ffffff" position={[3, -1, 4]} scale={[2, 5, 1]} target={[0, 0, 0]} />
            </Environment>
            <hemisphereLight args={["#fff4e6", "#2a2438", 0.3]} />
            <directionalLight
                position={[-3.5, 4.5, 6]}
                intensity={2.6}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-radius={5}
                shadow-bias={-0.0004}
                shadow-normalBias={0.02}
                shadow-camera-left={-4}
                shadow-camera-right={4}
                shadow-camera-top={4}
                shadow-camera-bottom={-4}
            />

            <group ref={rig} position={[0, -0.3, 0]}>
                {/* thick back panel: liner on the inside, paper on the edges */}
                <mesh geometry={back} position={[0, 0, -(BACK_DEPTH + 0.01)]} receiveShadow castShadow>
                <meshStandardMaterial attach="material-0" map={inside} roughness={0.9} bumpMap={bump} bumpScale={0.5} />
                <meshStandardMaterial attach="material-1" map={outside} color="#cfcfcf" roughness={0.9} />
                </mesh>

                <Letter
                  P={P}
                  map={cardTex ?? letterTex}
                  bump={bump}
                  aspect={cardSpec?.aspect ?? LW / LH}
                  open={cardOpen && (!cardSpec || !!cardTex)}
                />

                {/* thick front pocket */}
                <mesh geometry={pocket} position={[0, 0, Z_POCKET]} castShadow receiveShadow>
                    <meshStandardMaterial attach="material-0" map={outside} roughness={0.88} bumpMap={bump} bumpScale={0.5} />
                    <meshStandardMaterial attach="material-1" map={outside} color="#cfcfcf" roughness={0.9} />
                </mesh>

                <FlapShadow P={P} shape={theme.flap}/>
                <Flap P={P} outside={flapOutside} inside={flapInside} shape={theme.flap} bump={bump} outsideBump={flapBump} />
                {tapeColor ? (
                  <Tape P={P} color={tapeColor} shape={theme.flap} onOpen={onOpen} />
                ) : (
                  <Seal P={P} color={sealColor} emblem={sealEmblem} metal={!waxSeal && theme.seal.finish === "metal"} shape={waxSeal?.shape ?? "classic"} onOpen={onOpen} />
                )}
            </group>

            <ContactShadows position={[0, -H / 2 - 0.5, 0]} opacity={0.5} scale={9} blur={2.6} far={3} />

        </>
    );
}

const TAN_HALF = Math.tan((35 / 2) * (Math.PI / 180));

function FitCamera({ cardAspect } : { cardAspect?: number}) {
  const aspectRatio = cardAspect ?? LW / LH;
  const cardWidth = Math.min(LW , (H - 0.12) * aspectRatio * 2, W - 0.12 );
  const cardHeight = cardWidth / aspectRatio;

  useFrame(({ camera, size }) => {
    if (!size.width || !size.height) return;
    const viewAspect = size.width / size.height;
    const fitMargin = size.width >= 1280 ? 1.2 : 1.08;
    const needW = Math.max(W, cardWidth) * fitMargin;
    const needH = Math.max(H + FLAP_H, cardHeight) * fitMargin;
    const z = Math.max(needH / (2 * TAN_HALF), needW / (2 * TAN_HALF * viewAspect));
    if (camera.position.z !== z) {
      camera.position.z = z;
      camera.lookAt(0, 0, 0);
    }
  });
  return null;
}

type WaxSealView = Extract<ClosureDesign,{kind : "wax"}> & {
  color : string;
};

export default function Envelope3D({
  theme,
  letter,
  accent,
  cardSpec,
  cardTexts,
  waxSeal,
  tapeColor,
  onOpened,
  fill,
  onOpenStart,
}: {
  theme: EnvelopeTheme;
  letter: LetterContent;
  accent?: string;
  cardSpec?: CardSpec | null;
  cardTexts: CardTexts;
  waxSeal?: WaxSealView;
  tapeColor?: string;
  onOpened?: () => void;
  fill?: boolean;
  onOpenStart?: () => void; 
}) {
  const [open, setOpen] = useState(false);
  const openStartedRef = useRef(false);
  return (
    <div style={fill ? { width: "100%", height: "100%" } : { width: "100%", maxWidth: 720, height: 560 }}>
      <Canvas
        shadows="percentage"
        camera={{ position: [0.3, 0.9, 9.2], fov: 35, near: 0.5, far: 30 }}
        dpr={fill ? [1, 1.25] : [1, 1.5]}
      >
        <FitCamera cardAspect={cardSpec?.aspect}/>
        <Scene
          open={open}
          theme={theme}
          letter={letter}
          accent={accent}
          cardSpec={cardSpec}
          cardTexts={cardTexts}
          waxSeal={waxSeal}
          tapeColor={tapeColor}
          onOpen={() => {
            if (openStartedRef.current) return;
            openStartedRef.current = true;
            setOpen(true);
            onOpenStart?.();
          }}
          onOpened={onOpened}
        />
      </Canvas>
    </div>
  );
}
