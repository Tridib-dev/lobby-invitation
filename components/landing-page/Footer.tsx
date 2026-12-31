"use client";

import { PERCH_ID } from "@/src/lib/birdFrames";
import React, { useEffect, useRef } from "react";
import { FiGithub, FiInstagram, FiLinkedin } from "react-icons/fi";



const ART = "/art";

const MESSAGE = "Thank you guyss ! for sending sweet and wonderful invitations through Lobby-invitations. Every envelope is wrapped with love and compassion to the guests for sending over good news and i hope you guys find it usefull ";
const ABOUT = "HI , Its Tridib, Your mail man,  say hello to me , any time !";

const SOCIALS = [
    { label: "GitHub", href: "https://github.com/Tridib-dev" },
    { label: "Instagram", href: "https://instagram.com/tridib_dev_09" },
    { label: "LinkedIn", href: "https://linkedin.com/in/tridib-dey-3276b5405" },
    { label: "X", href: "https://x.com/tridib_deylabs" },
]

const PERCH = { x : 70 , y : 16 };
const HOUSE_H = "clamp(92px, 23vw, 440px)";
const MAILBOX_H = "clamp(58px, 12vw, 230px)";

const HOUSE_SRC = `${ART}/objects/houses/house-trimmed.webp`;
const HOUSE_RATIO = 3250 / 4513;

const MAILBOX_SRC = `${ART}/objects/post-box/mail-box-trimmed.webp`;
const MAILBOX_RATIO = 3801 / 4179;
 
const FOLIAGE_BLEND: React.CSSProperties = {
    opacity: 0.88,
    mixBlendMode: "multiply",
    maskImage: "linear-gradient(to bottom, black 0%, black 68%, rgba(0,0,0,.82) 84%, rgba(0,0,0,.38) 96%, transparent 100%)",
    WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 68%, rgba(0,0,0,.82) 84%, rgba(0,0,0,.38) 96%, transparent 100%)",
};

function SocialIcon({ label }: { label: string }) {
    if (label === "GitHub") return <FiGithub aria-hidden="true" className="h-full w-full" />;
    if (label === "Instagram") return <FiInstagram aria-hidden="true" className="h-full w-full" />;
    if (label === "LinkedIn") return <FiLinkedin aria-hidden="true" className="h-full w-full" />;
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-7.1L5.7 22H2.5l7.3-8.4L2 2h6.3l4.4 6.6L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
        </svg>
    );
}


export default function Footer() {
    const root = useRef<HTMLElement>(null);
    const sky = useRef<HTMLImageElement>(null);
    const trees = useRef<HTMLImageElement>(null);

    useEffect(() => {
        let raf = 0;
        const footer = root.current;
        const community = footer?.previousElementSibling as HTMLElement | null;

        const updateOverlap = () => {
            if (!footer || !community?.hasAttribute("data-community-section")) return;
            const height = community.getBoundingClientRect().height;
            footer.style.marginTop = `${-height}px`;
            footer.style.paddingTop = `${height}px`;
        };

        const apply = () => {
            raf = 0;
            if (!footer || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const top = footer.getBoundingClientRect().top;
            const p = Math.min(1, Math.max(0, 1 - top / window.innerHeight));

            if(sky.current) sky.current.style.transform = `translate3d(0, ${(1 - p) * -90}px, 0)`;
            if(trees.current) trees.current.style.transform = `translate3d(0, ${(1 - p) * 50}px, 0)`;
        };

        const onScroll = () => {
            if(!raf) raf = requestAnimationFrame(apply);
        };
        updateOverlap();
        apply();
        addEventListener("scroll" , onScroll , { passive : true });
        addEventListener("resize", updateOverlap);
        const resizeObserver = community ? new ResizeObserver(updateOverlap) : null;
        if (community?.hasAttribute("data-community-section")) resizeObserver?.observe(community);
        return () => {
            removeEventListener("scroll" , onScroll);
            removeEventListener("resize", updateOverlap);
            resizeObserver?.disconnect();
            cancelAnimationFrame(raf);
        };
    },[]);


    //effects
    const fade =  "linear-gradient(to bottom, transparent 0%, #000 28%)";
    return (
        <footer
            ref={root}
            className="relative min-h-svh overflow-hidden"
            style={{
                isolation: "isolate",
                zIndex: 0,
            }}
        >
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{ zIndex: 0, backgroundColor: "#e88d42" }}
            >
                <img 
                    ref={sky} 
                    src={`${ART}/parallax/sky-2.jpg`} 
                    loading="lazy"
                    decoding="async"
                    alt="" 
                    className="absolute left-0 top-0 h-[115%] w-full object-cover" 
                    style={{ zIndex : 0 , maskImage : fade , WebkitMaskImage : fade , willChange : "transform" }} 
                />
                <div
                    className="absolute inset-0 z-[1]"
                >
                    <img
                        ref={trees}
                        src={`${ART}/parallax/potential-bg-trees-bg.png`}
                        loading="lazy"
                        decoding="async"
                        alt=""
                        className="absolute bottom-0 left-0 w-full"
                        style={{
                            maxWidth: "none",
                            willChange: "transform",
                            maskImage: "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.12) 14%, rgba(0,0,0,0.55) 26%, black 38%)",
                            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.12) 14%, rgba(0,0,0,0.55) 26%, black 38%)",
                        }}
                    />
                </div>
                <div 
                    className="absolute inset-x-0 bottom-0 h-[16vh]" 
                    style={{ 
                        zIndex : 2 , 
                        background : "linear-gradient(to top, rgba(40,18,12,0.75), transparent)",
                    }} 
                />
            </div>

            <div 
                className="relative mx-auto flex min-h-[78svh] w-[min(100%,1800px)] flex-row items-end justify-between gap-1 pb-[5vh] pt-[8vh] translate-y-[clamp(12px,3vh,36px)]" 
                style={{ zIndex : 3 }}
            >
                <div 
                    className="relative w-[clamp(170px,38vw,550px)] shrink-0 self-end translate-y-[clamp(10px,2vh,24px)]" 
                    style={{ filter: "drop-shadow(0 18px 16px rgba(28,15,8,.3))" }}
                >
                    <img 
                        src={`${ART}/objects/tress%20and%20bushes/grarss-2.png`} 
                        loading="lazy"
                        decoding="async"
                        alt="" 
                        aria-hidden="true" 
                        className="absolute bottom-[0%] right-[67%] z-20 w-[24%] max-w-none scale-x-[-1]" 
                        style={{ ...FOLIAGE_BLEND, filter: "drop-shadow(0 8px 8px rgba(35,22,13,.3))" }} 
                    />
                    <img 
                        src={`${ART}/objects/tress%20and%20bushes/grass-1.png`}     
                        loading="lazy"
                        decoding="async"
                        alt="" 
                        aria-hidden="true" 
                        className="pointer-events-none absolute bottom-[0%] left-[7%] z-20 w-[26%] max-w-none" 
                        style={{ ...FOLIAGE_BLEND, filter: "drop-shadow(0 8px 8px rgba(35,22,13,.34))" }} 
                    />

                    <img 
                        src={`${ART}/objects/sign-board/sign-board.webp`}     
                        loading="lazy"
                        decoding="async"
                        alt="" 
                        aria-hidden="true" 
                        className="relative z-10 block h-auto w-full" 
                    />
                    <img 
                        src={`${ART}/objects/tress%20and%20bushes/grass-1.png`} 
                        loading="lazy"
                        decoding="async"
                        alt="" 
                        aria-hidden="true" 
                        className="pointer-events-none absolute -bottom-[1%] -right-[5%] z-20 w-[52%] max-w-none" 
                        style={{ ...FOLIAGE_BLEND, filter: "drop-shadow(0 7px 8px rgba(35,22,13,.32))" }} 
                    />
                    <div 
                        className="absolute inset-0 z-30" 
                        style={{ 
                            color: "#17110d", 
                            textShadow: "0 1px 0 rgba(255,245,220,.7), 0 -1px 1px rgba(0,0,0,.38)", 
                            fontFamily: "var(--font-lora), serif" 
                        }}
                    >
                        <div 
                            className="absolute left-[15%] top-[7%] flex h-[11%] w-[70%] items-center justify-center overflow-hidden text-center"
                        >
                            <h2 className="m-0 text-[clamp(13px,1.4vw,22px)] font-bold leading-tight">A note for you :)</h2>
                        </div>
                        <div className="absolute left-[17%] top-[23%] flex h-[19%] w-[66%] items-center justify-center overflow-hidden text-center">
                            <p className="m-0 text-[clamp(10px,.95vw,15px)] font-semibold leading-[1.3]">
                                <span className="hidden sm:inline">{MESSAGE}</span>
                                <span className="sm:hidden">Thanks for sharing your celebrations with Lobby Invitations.</span>
                            </p>
                        </div>
                        <div className="absolute left-[17%] top-[45%] flex h-[14%] w-[66%] flex-col items-center justify-center overflow-hidden text-center">
                            <h3 className="m-0 text-[clamp(12px,1.2vw,18px)] font-bold leading-tight">About Me</h3>
                            <p className="m-0 mt-[.45em] text-[clamp(10px,.9vw,14px)] font-semibold leading-[1.3]">
                                <span className="hidden sm:inline">{ABOUT}</span>
                                <span className="sm:hidden">Hi, I&apos;m Tridib. Say hello anytime!</span>
                            </p>
                        </div>
                        <div className="absolute left-[15%] top-[60%] flex h-[14%] w-[70%] flex-col items-center justify-center overflow-hidden text-center">
                            <div className="flex items-center justify-center gap-[clamp(8px,1.2vw,18px)]">
                                {SOCIALS.map((s) => (
                                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label} className="flex h-[clamp(26px,2.5vw,38px)] w-[clamp(26px,2.5vw,38px)] items-center justify-center rounded-full border border-black/30 bg-black/[0.04] transition hover:bg-black/10">
                                        <span className="block h-[58%] w-[58%]"><SocialIcon label={s.label} /></span>
                                    </a>
                                ))}
                            </div>
                            <p className="m-0 mt-[.35em] text-[clamp(8px,.7vw,11px)] font-semibold leading-tight">© {new Date().getFullYear()} Lobby Invitations</p>
                        </div>
                    </div>
                </div>
                <div className="relative flex w-[36%] shrink-0 items-end justify-end gap-0 self-end translate-x-[clamp(10px,2vw,36px)] translate-y-[clamp(8px,2vh,22px)]">
                        <div 
                            className="relative z-10" 
                            style={{ 
                                height : MAILBOX_H , 
                                width: `calc(${MAILBOX_H} * ${MAILBOX_RATIO})`,
                                marginRight: "clamp(-28px,-1.6vw,-8px)" 
                            }}
                        >
                            <div 
                                aria-hidden 
                                className="absolute -bottom-[2%] left-[4%] right-[4%] h-[10%] rounded-[50%] blur-md" 
                                style={{ 
                                    background: "radial-gradient(ellipse, rgba(20,12,8,.48), rgba(20,12,8,0) 72%)" 
                                }} 
                            />
                            <img 
                                src={`${ART}/objects/tress%20and%20bushes/bush-2.png`} 
                                loading="lazy"
                                decoding="async"
                                alt="" 
                                aria-hidden="true" 
                                className="absolute -bottom-[2%] -left-[26%] z-0 w-[150%] max-w-none" 
                                style={{ 
                                    ...FOLIAGE_BLEND, 
                                    filter: "drop-shadow(0 8px 8px rgba(35,22,13,.3))"
                                }} 
                            />
                            <div 
                                className="absolute md:inset-0 z-10 mt-[-60]" 
                                style={{ transform: "translateY(-clamp(90px,10vh,130px))" }}
                            >
                                <img 
                                    src={MAILBOX_SRC} 
                                    loading="lazy"
                                    decoding="async"
                                    alt="A red mailbox" 
                                    className="block h-full w-full" 
                                    style={{ 
                                        filter: "drop-shadow(0 10px 8px rgba(0,0,0,.38))" 
                                    }} 
                                />
                                <div 
                                    id={PERCH_ID} 
                                    style={{ 
                                        position : "absolute" , 
                                        left : `${PERCH.x}%` , 
                                        top : `${PERCH.y}%` , 
                                        width : 1 , 
                                        height : 1 
                                    }} 
                                />
                            </div>
                            <img 
                                src={`${ART}/objects/tress%20and%20bushes/grarss-2.png`} 
                                loading="lazy"
                                decoding="async"
                                alt="" 
                                aria-hidden="true" 
                                className="pointer-events-none absolute -bottom-[1%] left-[16%] z-20 w-[68%] max-w-none" 
                                style={{ 
                                    ...FOLIAGE_BLEND, 
                                    filter: "drop-shadow(0 8px 8px rgba(35,22,13,.34))" 
                                }} 
                            />
                        </div>

                        <div 
                            className="relative z-0" 
                            style={{ 
                                height: HOUSE_H, 
                                width: `calc(${HOUSE_H} * ${HOUSE_RATIO})`,
                            }}
                        >
                            <div 
                                aria-hidden 
                                className="absolute -bottom-[2%] left-[5%] right-[5%] h-[10%] rounded-[50%] blur-lg" 
                                style={{ 
                                    background: "radial-gradient(ellipse, rgba(20,12,8,.5), rgba(20,12,8,0) 72%)" 
                                }} 
                            />
                            <img 
                                src={`${ART}/objects/tress%20and%20bushes/bush-1.png`} 
                                loading="lazy"
                                decoding="async"
                                alt="" 
                                aria-hidden="true" 
                                className="absolute -bottom-[1%] -right-[18%] z-0 w-[44%] max-w-none" 
                                style={{ ...FOLIAGE_BLEND, filter: "drop-shadow(0 8px 8px rgba(35,22,13,.3))" }} 
                            />
                            <img 
                                src={HOUSE_SRC} 
                                loading="lazy"
                                decoding="async"
                                alt="A little house" 
                                className="relative z-10 block h-full w-full" 
                                style={{ filter: "drop-shadow(0 12px 10px rgba(0,0,0,.38))" }} 
                            />
                            <img 
                                src={`${ART}/objects/tress%20and%20bushes/grass-1.png`} 
                                loading="lazy"
                                decoding="async"
                                alt="" 
                                aria-hidden="true" 
                                className="pointer-events-none absolute bottom-[0%] left-[7%] z-20 w-[100%] max-w-none" 
                                style={{ ...FOLIAGE_BLEND, filter: "drop-shadow(0 8px 8px rgba(35,22,13,.34))" }} 
                            />
                            <img 
                                src={`${ART}/objects/tress%20and%20bushes/bush-2.png`} 
                                loading="lazy"
                                decoding="async"
                                alt="" 
                                aria-hidden="true" 
                                className="pointer-events-none absolute bottom-[1%] right-[-8%] z-20 w-[34%] max-w-none" 
                                style={{ ...FOLIAGE_BLEND, filter: "drop-shadow(0 8px 8px rgba(35,22,13,.34))" }} 
                            />
                        </div>
                </div>
            </div>
        </footer>
    );
}
