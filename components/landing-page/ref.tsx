"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";

function LandingStartupGate() {
  const lenis = useLenis();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!lenis) return;

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    let cancelled = false;

    html.style.overflow = "hidden";
    lenis.stop();

    const waitForImage = async (img: HTMLImageElement) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
      }

      try {
        await img.decode();
      } catch {
        // Let the page continue if an image fails to decode.
      }
    };

    const landingImages = Array.from(document.images);

    // Start the images marked lazy in the lower sections too.
    landingImages.forEach((img) => {
    img.loading = "eager";
    });

    // The landing page also has this image as a CSS background.
    const pageBackground = new Image();
    pageBackground.src = "/art/parallax/sky.webp";

    const allImagesReady = Promise.all(
    [...landingImages, pageBackground].map(waitForImage)
    );

    const allAssetsReady = Promise.all([
    allImagesReady,
    document.fonts.ready,
    ]);

    void allAssetsReady
    .then(
        () =>
        new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        })
    )
    .then(() => {
        if (cancelled) return;

        html.style.overflow = previousOverflow;
        lenis.start();
        setReady(true);
    });

    return () => {
      cancelled = true;
      html.style.overflow = previousOverflow;
      lenis.start();
    };
  }, [lenis]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("landing-hide-scrollbar");

    return () => {
      root.classList.remove("landing-hide-scrollbar");
    };
  },[]);

  if (ready) return null;

  

  return (
    <div
      role="status"
      aria-live="polite"
      onWheel={(event) => event.preventDefault()}
      onTouchMove={(event) => event.preventDefault()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "grid",
        placeItems: "center",
        background: "#9fbfc0",
        color: "#2b2622",
        fontFamily: "var(--font-lora), Georgia, serif",
        fontSize: "clamp(1.4rem, 4vw, 2.4rem)",
      }}
    >
      Preparing the lobby…
    </div>
  );
}

export default function LandingSmoothScroll({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.25,
        anchors: true,
        respectReducedMotion: true,
      }}
    >
      <LandingStartupGate />
      {children}
    </ReactLenis>
  );
}