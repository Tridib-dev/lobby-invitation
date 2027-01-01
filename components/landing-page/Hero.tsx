"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CreateInvitationButton from "@/components/CreateInvitationButton";
import UseAnimations from 'react-useanimations';
import mail from 'react-useanimations/lib/mail';

const ART = "/art/parallax";

const POSTBOX_SRC = `${ART}/post-box-trimmed.webp`;
const box = { url : POSTBOX_SRC , w : 323 , h : 568 };
const POSTBOX_H = "clamp(380px, 58vh, 640px)"; 
const PLAQUE = { x: 51.4, y: 50.3, w: 60, h: 15.5 };
const HILLS_H = "58vh";
const HILLS_FOCUS = "center 35%";


const SPEED: Record<string, number> = { sky: 0.55, hills: 0.38, grass: 0.06, copy: -0.12, post: 0.1 };
const CENTERED = new Set(["copy", "post"]);

const VEINS =
  'url("data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='160'><filter id='m' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.006 0.02' numOctaves='5' seed='11'/><feColorMatrix values='0 0 0 0 0.85  0 0 0 0 0.69  0 0 0 0 0.27  1 0 0 0 0'/><feComponentTransfer><feFuncA type='table' tableValues='0 0 0 0 0 0.9 0 0 0 0 0'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#m)'/></svg>`
  ) +
  '")';


const fadeTop = (pct: number) => {
  const m = `linear-gradient(to bottom, transparent 0%, #000 ${pct}%)`;
  return { maskImage: m, WebkitMaskImage: m };
};

export default function Hero() {
  const els = useRef<Record<string, HTMLElement | null>>({});
  const [createHovered , setCreateHovered] = useState(false);
  
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const y = Math.min(window.scrollY, window.innerHeight * 1.2);
      for (const k of Object.keys(SPEED)) {
        const el = els.current[k];
        if (el) el.style.transform = `translate3d(${CENTERED.has(k) ? "-50%" : "0"}, ${y * SPEED[k]}px, 0)`;
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [box]);

  const tile = { width: "50%", height: "100%", objectFit: "cover" as const, objectPosition: HILLS_FOCUS, maxWidth: "none" };

  return (
    <section style={{ position: "relative", height: "100svh", minHeight: 640, overflow: "hidden", isolation: "isolate", background: "#fbf6ec" }}>
      {/* eslint-disable @next/next/no-img-element */}
      <img
        data-startup-image="true"
        ref={(e) => { els.current.sky = e; }}
        src={`${ART}/sky.webp`} 
        alt="" 
        draggable={false}
        loading="eager"
        fetchPriority="high"
        style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "125%", objectFit: "cover", zIndex: 0, willChange: "transform" }}
      />

      <div
        ref={(e) => { els.current.hills = e; }}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: HILLS_H, display: "flex", zIndex: 1, willChange: "transform", ...fadeTop(45) }}
      >
        <img src={`${ART}/back-hills.webp`} data-startup-image="true" alt="" draggable={false} style={tile} />
        <img src={`${ART}/back-hills.webp`} data-startup-image="true" alt="" draggable={false} style={{ ...tile, transform: "scaleX(-1)" }} />
      </div>

      <div
        ref={(e) => { els.current.copy = e; }}
        style={{ position: "absolute", zIndex: 4, left: "50%", top: "clamp(48px, 9vh, 100px)", width: "min(92%, 760px)", textAlign: "center", color: "#2b2622", willChange: "transform", transform : "translate3d(-50%,0,0)" }}
      >
        <h1 style={{ margin: 0, fontFamily: "var(--font-lora), Georgia, serif", fontWeight: 600, fontSize: "clamp(2.6rem, 8vw, 5.6rem)", lineHeight: 1.02, letterSpacing: "-0.02em" }}>
          Lobby Invitations
        </h1>
        <p style={{ margin: "1rem auto 0", maxWidth: "34rem", fontFamily: "var(--font-manrope), system-ui, sans-serif", fontSize: "clamp(1rem, 2.2vw, 1.2rem)", lineHeight: 1.55, fontWeight: 500 }}>
          Seal an invitation in a 3D envelope, share the link, and manage it later. No account needed.
        </p>
      </div>

      <img
        ref={(e) => { els.current.grass = e; }}
        src={`${ART}/ground-grass.webp`} 
        alt=""
        data-startup-image="true" 
        draggable={false}
        style={{ 
          position: "absolute", 
          left: 0, 
          bottom: 0, 
          width: "100%", 
          height: "auto", 
          maxWidth: "none", 
          zIndex: 5, 
          willChange: "transform",
           ...fadeTop(50) 
        }}
      />

      {/* post box + engraved button move together */}
      {box && (
        <div
          ref={(e) => { els.current.post = e; }}
          style={{
            position: "absolute", zIndex: 6, left: "50%", bottom: "5vh",
            height: POSTBOX_H, 
            width: `calc(${POSTBOX_H} * ${box.w / box.h})`,
            containerType: "inline-size", 
            willChange: "transform",
            transform : "translate3d(-50%,0,0)",
          }}
        >
            <img 
              src={box.url} 
              alt="A red post box"
              data-startup-image="true" 
              draggable={false}
              style={{ 
                width: "100%", 
                height: "100%", 
                display: "block", 
                filter: "drop-shadow(0 10px 8px rgba(43,38,34,0.28))" 
              }} 
            />
            <div 
              onPointerEnter={() => setCreateHovered(true)}
              onPointerLeave={() => setCreateHovered(false)}
              style={{ 
                    position : "absolute" , 
                    left : `${PLAQUE.x}%`,
                    top : `${PLAQUE.y}%`,
                    width : `${PLAQUE.w}%`,
                    height : `${PLAQUE.h}%`,
                    transform : "translate(-50% , -50%)",
                    zIndex : 7,
                }}
           >
                <CreateInvitationButton href="/create" >
                  <span className="flex w-full items-center justify-center gap-2 whitespace-nowrap">
                    <UseAnimations
                      animation={mail}
                      interaction="click-toggle"
                      active={createHovered}
                      size={24}
                      aria-hidden='true'
                    />
                    Create Invitation
                  </span>
                </CreateInvitationButton>
           </div>
        </div>
      )}
      <div
        aria-hidden
        style={{
          position: "absolute",
          insetInline: 0,
          bottom: 0,
          height: "18vh",
          zIndex: 5,
          pointerEvents: "none",
          background:
            "linear-gradient(to bottom, rgba(159,191,192,0) 0%, rgba(159,191,192,.38) 58%, #9fbfc0 100%)",
        }}
      />
      {/* eslint-enable @next/next/no-img-element */}
    </section>
  );
}
