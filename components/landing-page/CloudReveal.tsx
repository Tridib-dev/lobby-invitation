"use client";

import { useEffect, useRef } from "react";

const DIR = "/art/parallax/clouds";

const CLOUDS = [
  { from: "left",  direction:  1, x: -8, y:  5, h: 60, travel: 55, flip: false, f: 5 },
  { from: "right", direction: -1, x: 13, y: 6, h: 38, travel: 62, flip: true,  f: 5 },
  { from: "left",  direction:  1, x: 22, y: 41, h: 34, travel: 60, flip: true,  f: 5 },
  { from: "right", direction: -1, x:  2, y:  7, h: 49, travel: 52, flip: false, f: 5 },
  { from: "left",  direction:  1, x: 43, y: 16, h: 52, travel: 58, flip: true,  f: 5 },
  { from: "right", direction: -1, x: 25, y: 30, h: 60, travel: 65, flip: false, f: 5 },
];


const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function CloudReveal() {
  const outer = useRef<HTMLElement>(null);
  const items = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;

    const apply = () => {
        raf = 0;
        const el = outer.current;
        if (!el) return;

        const top = el.getBoundingClientRect().top;

        const startAt = window.innerHeight * 0.4 ;
        const distance = window.innerHeight * 1.6;
        const progress = clamp((startAt - top) / distance);

        const eased = progress * progress * (3 - 2 * progress);

        CLOUDS.forEach((cloud, i) => {
            const image = items.current[i];
            if (!image) return;

            image.style.transform = `translate3d(${cloud.direction * eased * cloud.travel}vw, 0, 0)` + (cloud.flip ? " scaleX(-1)" : "");
            
            image.style.opacity = String(1 - clamp((progress - 0.65) / 0.35));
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
            height: "68vh",
            marginTop: 0,
            overflow: "hidden",
            zIndex: 1,
            pointerEvents: "none",
        }}
        >
        {CLOUDS.map((cloud, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                key={i}
                ref={(el) => {
                    items.current[i] = el;
                }}
                src={`${DIR}/cloud-${cloud.f}.webp`}
                alt=""
                loading="lazy"
                decoding="async"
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
