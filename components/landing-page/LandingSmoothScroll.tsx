"use client";

import type { ReactNode } from "react";
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';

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
            {children}
        </ReactLenis>
    );
}