"use client";

import { useEffect, useRef } from "react";

const DIR = "/art/parallax/clouds";

const CLOUDS = [
  { from: "left", direction: 1,  x: 0, y: 0,  h: 34, f: 5 },
  { from: "left", direction: 1,  x: 8, y: 42, h: 18, f: 2 },
  { from: "right", direction: -1, x: 0, y: 0,  h: 34, f: 2 },
  { from: "right", direction: -1, x: 8, y: 42, h: 18, f: 5 },
];


const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function CloudReveal() {
  const outer = useRef<HTMLElement>(null);
  const items = useRef<(HTMLImageElement | null)[]>([]);
  const startTop = useRef<number | null>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;

    const apply = () => {
        raf = 0;
        const el = outer.current;
        if (!el) return;

        const top = el.getBoundingClientRect().top;
        startTop.current ??= top;


        const startAt = window.innerHeight * 0.72;
        const distance = window.innerHeight * 0.24;
        const progress = clamp((startAt - top) / distance);

        const eased = progress * progress * (3 - 2 * progress);

        CLOUDS.forEach((cloud, i) => {
            const image = items.current[i];
            if (!image) return;

            image.style.transform = `translate3d(${cloud.direction * eased * 160}vw, 0, 0)` + (cloud.from === "right" ? " scaleX(-1)" : "");
            
            image.style.opacity = String(1 - clamp((progress - 0.9) / 0.2));
        });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
        ref={outer}
        aria-hidden
        style={{
            position: "relative",
            height: "38vh",
            marginTop: 0,
            overflow: "hidden",
            zIndex: 1,
            pointerEvents: "none",
        }}
        >
        {CLOUDS.map((cloud, i) => (
            <img
                key={i}
                ref={(el) => {
                    items.current[i] = el;
                }}
                src={`${DIR}/cloud-${cloud.f}.png`}
                alt=""
                style={{
                    position: "absolute",
                    left: cloud.from === "left" ? `${cloud.x}vw` : undefined,
                    right: cloud.from === "right" ? `${cloud.x}vw` : undefined,
                    top: `${cloud.y}%`,
                    height: `${cloud.h}vh`,
                    width: "auto",
                    maxHeight: "100%",
                    willChange: "transform, opacity",
                }}
            />
        ))}
    </section>
  );
}
