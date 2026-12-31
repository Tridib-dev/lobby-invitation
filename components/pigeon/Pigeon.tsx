"use client";

import { useEffect, useRef } from "react";
import {
  FLAP_CYCLE,
  PERCHED_SRC,
  PERCH_ID,
  frameSrc,
} from "@/src/lib/birdFrames"


/* ---------- tuning knobs ---------- */
const FLY_W = 120; 
const PERCH_W = 147; 
const TAKEOFF_FLAPS = 4; 
const PERCH_FOOT_OFFSET = 0; 
const LAND_AT = 0.98; 
/* ---------------------------------- */

type Mode =
  | "hidden"
  | "cruise"
  | "leaving"
  | "landing"
  | "settling"
  | "perched"
  | "takeoff";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const FRAMES = Array.from(new Set(FLAP_CYCLE));

export default function Pigeon() {
  const wrap = useRef<HTMLDivElement>(null);
  const frameEls = useRef<Record<number, HTMLImageElement | null>>({});
  const perchedEl = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = wrap.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const S = {
      mode: "hidden" as Mode,
      x: 0, y: 0, vx: 0, vy: 0,
      sx: 1, // 1 = facing left (native), -1 = facing right
      face: 1,
      phase: 0, // 0..1 through FLAP_CYCLE; 0 means wings down
      flapping: false,
      flapCount: 0,
      stage: 0,
      t: 0,
      last: performance.now(),
      lastY: -1,
      lastScrollT: 0,
      shown: -1,
      perchedShown: false,
    };

    const perchPoint = () => {
      const r = document.getElementById(PERCH_ID)?.getBoundingClientRect();
      return r ? { x: r.left + r.width / 2, y: r.top, top: r.top } : null;
    };

    const showFrame = (n: number) => {
      if (S.shown === n) return;
      S.shown = n;
      for (const k of FRAMES) {
        const f = frameEls.current[k];
        if (f) f.style.visibility = k === n ? "visible" : "hidden";
      }
    };
    const setPerched = (on: boolean) => {
      if (S.perchedShown === on) return;
      S.perchedShown = on;
      if (perchedEl.current) perchedEl.current.style.visibility = on ? "visible" : "hidden";
      for (const k of FRAMES) {
        const f = frameEls.current[k];
        if (f && on) f.style.visibility = "hidden";
      }
      if (on) S.shown = -1;
    };

    let raf = 0;
    const schedule = () => {
      if(!raf) raf = requestAnimationFrame(tick);
    };
    
    
    const tick = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - S.last) / 1000);
      S.last = now;
      S.t += dt;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const p = clamp(scrollY / max, 0, 1);
      if (scrollY !== S.lastY) { S.lastY = scrollY; S.lastScrollT = S.t; }
      const idle = S.t - S.lastScrollT > 0.7;
      const perch = perchPoint();

      /* ----- reduced motion: just sit on the mailbox ----- */
      if (reduce) {
        if (perch) {
          setPerched(true);
          el.style.opacity = "1";
          el.style.transform = `translate(
            ${perch.x - FLY_W / 2}px,
            ${perch.y - 110 + PERCH_FOOT_OFFSET}px
          )`;
        } else el.style.opacity = "0";
        return;
      }

      /* ----- mode transitions ----- */
      const perchNear = !!perch && perch.top < vh * LAND_AT;
      switch (S.mode) {
        case "hidden":
          if (perchNear && perch) {
            S.mode = "perched"; S.x = perch.x; S.y = perch.y; S.face = 1;
          } else if (scrollY > 8) {
            S.mode = "cruise";
            S.x = vw + 140; S.y = vh * 0.2; S.vx = -140; S.vy = 20;
            S.flapping = true; S.phase = 0;
          }
          break;
        case "cruise":
          if (scrollY < 4) S.mode = "leaving";
          else if (perchNear) { S.mode = "landing"; S.stage = 0; }
          break;
        case "leaving":
          if (scrollY > 8) S.mode = "cruise";
          else if (S.x > vw + 120) { S.mode = "hidden"; S.flapping = false; S.phase = 0; }
          break;
        case "landing":
        case "settling":
          if (!perch || perch.top > vh) S.mode = "cruise";
          break;
        case "perched":
          if (perch && perch.top > vh) {
            S.mode = "takeoff"; S.flapping = true; S.phase = 0; S.flapCount = 0;
          }
          break;
        case "takeoff":
          if (perch && perch.top < vh * LAND_AT) { S.mode = "landing"; S.stage = 1; }
          else if (S.flapCount >= TAKEOFF_FLAPS) S.mode = "cruise";
          break;
      }

      /* ----- target + spring stiffness per mode ----- */
      let tx = S.x, ty = S.y, k = 5, c = 4.6;
      const wobX = Math.sin(S.t * 0.55) * 12;
      const wobY = Math.sin(S.t * 0.75) * 6;

      if (S.mode === "cruise") {
        // zig-zag: wanders left toward the centre, then back to the right
        const fx = clamp(0.58 + 0.3 * Math.sin(p * 17) + 0.12 * Math.sin(p * 5.3 + 1), 0.12, 0.9);
        const fy = clamp(0.3 + 0.17 * Math.sin(p * 11 + 0.7) + 0.06 * Math.sin(p * 29), 0.12, 0.6);
        tx = vw * fx + wobX; ty = vh * fy + wobY;
      } else if (S.mode === "leaving") {
        tx = vw + 220; ty = vh * 0.12; k = 2.5; c = 2.4;
      } else if (S.mode === "landing" && perch) {
        k = 3; c = 3.2;
        if (S.stage === 0) { tx = perch.x + 90; ty = perch.y - 90; } // approach from the right, so it ends facing left
        else { tx = perch.x; ty = perch.y; }
        const d = Math.hypot(tx - S.x, ty - S.y);
        if (S.stage === 0 && d < 45) S.stage = 1;
        if (S.stage === 1 && d < 20) {
          S.mode = "perched";
          S.x = perch.x; S.y = perch.y; S.vx = 0; S.vy = 0;
          S.flapping = false; S.phase = 0;
        }
      } else if (S.mode === "settling" && perch) {
        tx = perch.x; ty = perch.y; k = 4; c = 3.6;
        if (S.phase === 0 && !S.flapping) {
          S.mode = "perched";
          S.x = perch.x; S.y = perch.y; S.vx = 0; S.vy = 0;

        }
      } else if (S.mode === "takeoff" && perch) {
        // Advance the flight path one step at the end of each flap cycle.
        const n = S.flapCount;
        tx = perch.x - n * 10;
        ty = perch.y - 24 - n * 34;
        k = 4.5; c = 4.6;
      } else if (S.mode === "perched" && perch) {
        S.x = perch.x; S.y = perch.y; S.vx = 0; S.vy = 0;
      }

      /* ----- physics ----- */
      if (S.mode !== "perched" && S.mode !== "hidden") {
        S.vx += (k * (tx - S.x) - c * S.vx) * dt;
        S.vy += (k * (ty - S.y) - c * S.vy) * dt;
        S.x += S.vx * dt;
        S.y += S.vy * dt;

      }

      /* ----- flapping: always starts and ends on wings-down ----- */
      
      if (S.mode === "cruise") S.flapping = true;
      let rate = 0;
      if (S.mode === "cruise") rate = idle ? 1.3 : 2.3 + clamp(-S.vy / 160, 0, 1.4);
      else if (S.mode === "leaving") rate = 2.8;
      else if (S.mode === "takeoff") rate = 2.4 + S.flapCount * 0.25;
      else if (S.mode === "landing") rate = 1.9;
      else if (S.mode === "settling") rate = 1.5;

      if ((S.flapping || S.phase > 0) && rate > 0) {
        const prev = S.phase;
        S.phase += rate * dt;
        if (S.phase >= 1) {
          S.flapCount++;
          S.phase = S.flapping ? S.phase - 1 : 0;
        }
      } else if (!S.flapping) S.phase = 0;

      /* ----- facing, with a squash-turn instead of an instant mirror ----- */
      if (S.mode !== "perched" && S.mode !== "settling") {
        if (S.vx > 28) S.face = -1;
        else if (S.vx < -28) S.face = 1;
      } else S.face = 1; // perched bird faces left, toward the page
      S.sx += (S.face - S.sx) * Math.min(1, dt * 9);

      /* ----- render ----- */
      if (S.mode === "hidden") { 
        el.style.opacity = "0"; 
        return; 
      }
      el.style.opacity = "1";

      
      if (S.mode === "perched") {
        setPerched(true);
        const breath = 1 + 0.006 * Math.sin(S.t * 1.4);
        const tilt = 0.25 * Math.sin(S.t * 0.7);
        el.style.transform = `translate(${S.x - FLY_W / 2}px, ${S.y - 110}px) rotate(${tilt}deg) scale(${breath})`;
        el.style.transformOrigin = "50% 100%";
        schedule();
        return;
      }

      setPerched(false);
      showFrame(FLAP_CYCLE[Math.floor(S.phase * FLAP_CYCLE.length) % FLAP_CYCLE.length]);
      const bob = -Math.sin(S.phase * Math.PI * 2) * 1;
      const dir = S.sx >= 0 ? 1 : -1;
      const rot = clamp(-S.vy * 0.035, -7, 7) * dir; // gentle pitch while climbing or descending
      el.style.transformOrigin = "50% 70%";
      el.style.transform =
        `translate(${S.x - FLY_W / 2}px, ${S.y - 110 + bob}px) rotate(${rot}deg) scaleX(${S.sx})`;
      schedule();
    };



    const onScroll = () => schedule();

    window.addEventListener("scroll" , onScroll , { passive : true });
    schedule();

    return () => {
      removeEventListener("scroll",onScroll);
      cancelAnimationFrame(raf);
    }
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden
      style={{
        position: "fixed", left: 0, top: 0, width: FLY_W, height: 110,
        pointerEvents: "none", zIndex: 50, opacity: 0, willChange: "transform",
      }}
    >
      {FRAMES.map((n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={n}
          ref={(e) => { frameEls.current[n] = e; }}
          src={frameSrc(n)}
          alt=""
          style={{ position: "absolute", left: 0, bottom: -36, width: FLY_W, visibility: "hidden" }}
        />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={perchedEl}
        src={PERCHED_SRC}
        alt=""
        style={{
          position: "absolute", left: (FLY_W - PERCH_W) / 2, bottom: -36,
          width: PERCH_W, visibility: "hidden",
        }}
      />
    </div>
  );
}
