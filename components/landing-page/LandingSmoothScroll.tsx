"use client";

import { useEffect , useState, type ReactNode } from "react";
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';



function LandingStartUpGate() {
  const lenis = useLenis();
  const [ready, setReady] = useState(false);


  useEffect(() => {
    if(!lenis) return;

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    let cancelled = false;

    html.style.overflow = "hidden";
    lenis.stop();

    const waitForImage = async (img : HTMLImageElement) => {
      if(!img.complete) {
        await new Promise<void>((res) => {
          img.addEventListener("load", () => res(), { once : true });
          img.addEventListener("error", () => res() , { once : true });
        });
      }

      try {
        await img.decode();
      } catch {
        // letting the paage beingg shown  if some thing fails to do so ...
      }
    };

    const landingImages = Array.from(document.images);

    landingImages.forEach((img) => {
      img.loading="eager";
    });

    const pageBackground = new Image();
    pageBackground.src = "/art/parallax/sky.webp";

    const allImagesReady = Promise.all(
      [...landingImages , pageBackground].map(waitForImage)
    );

    const allAssetsReady = Promise.all([
      allImagesReady,
      document.fonts.ready,
    ]);


    void allAssetsReady.then(() => new Promise<void>((res) => {
      requestAnimationFrame(() => requestAnimationFrame(() => res()));
    })).then(() => {

      if(cancelled) return;

      html.style.overflow = previousOverflow;
      lenis.start();
      setReady(true);
    });

    return () => {
      cancelled = true;
      html.style.overflow = previousOverflow;
      lenis.start();
    };
    
  },[lenis])

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("landing-hide-scrollbar");

    return() => {
      root.classList.remove("landing-hide-scrollbar");
    }
  },[]);

  if(ready) return null;



  return (
    // tmp for now will chnge later to good quality pre loader animatio like insta
    <div 
      role="status"
      aria-live="polite"
      onWheel={(e) => e.preventDefault()}
      onTouchMove={(e) => e.preventDefault()}
      style={{
        position: "fixed",
        inset : 0,
        zIndex : 9999,
        display: "grid",
        placeItems: "center",
        background : "#803a0e",
        color : "#edede6",
        fontFamily : "var(--font-lora), Georgia, serif",
        fontSize : "clamp(1.4rem, 4vw, 2.4rem)",
      }}
    >
      Loading
    </div>
  );
}


export default function LandingSmoothScroll({
    children,
} : { children : ReactNode }) {
    return (
        <ReactLenis
            root
            options={{
                autoRaf : true,
                lerp : 0.25,
                anchors : true,
                respectReducedMotion : true,
            }}
        >
          <LandingStartUpGate />
            {children}
        </ReactLenis>
    );
}