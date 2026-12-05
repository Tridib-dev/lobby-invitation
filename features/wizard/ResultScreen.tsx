"use client";

import { BadgeCheck, Check, ChevronDown, Copy, Copy as CopyIcon, ExternalLink, Globe2, LockKeyhole, Share2 } from "lucide-react";
import { useState } from "react";


const confettiColors =  ["#f5d76e", "#e99baf", "#9bd6c6", "#b8a8ee", "#ffffff"];

export  default function ResultScreen({
    id,
    title,
    viewingProtected,
    controlProtected,
    onAnother,
} : {
    id :  string;
    title : string;
    viewingProtected : boolean;
    controlProtected : boolean;
    onAnother : () => void;
}) {
    const [ copied , setCopied ] = useState<"guest"|"control"|null>(null);
    const [shared , setShared] = useState(false);



    function getUrl(kind: "guest" | "control") {
        const path = kind === "guest" ? `/i/${id}` : `/edit/${id}`;
        return new URL(path, window.location.origin).toString();
    }

    async function copyLink(which: "guest" | "control") {
        try {
            await navigator.clipboard.writeText(getUrl(which));
            setCopied(which);
            window.setTimeout(() => setCopied(null), 1800);
        } catch {
            setCopied(null);
        }
    }

    async function Share() {
        try {
            if (navigator.share) {
            await navigator.share({ title, url: getUrl("guest") });
            setShared(true);
            window.setTimeout(() => setShared(false), 1800);
            } else {
            await copyLink("guest");
            }
        } catch (error) {
            if (error instanceof Error && error.name === "AbortError") return;
            await copyLink("guest");
        }
    }

    return (
        <main 
            className="relative isolate min-h-screen overflow-hidden px-4 py-10 text-white sm:py-16"
            style={{
                backgroundColor : "#d98b5b",
                backgroundImage: "url('/art/parallax/potential-bg-trees-bg.png'), linear-gradient(rgba(61, 29, 13, 0.35), rgba(61, 29, 13, 0.55)), url('/art/parallax/sky-2.jpg')",
                backgroundSize: "cover, 100% 100%, cover",
                backgroundPosition: "left bottom, center, center top",
                backgroundRepeat: "no-repeat",
            }}
        >
        <style>{`
            @keyframes invitation-confetti-fall {
                0% { opacity: 0; transform: translateY(-20px) rotate(0deg); }
                12% { opacity: 1; }
                100% { opacity: 0; transform: translateY(360px) rotate(620deg); }
            }

            .invitation-confetti-piece {
                position: absolute;
                top: -12px;
                width: 8px;
                height: 13px;
                border-radius: 2px;
                animation: invitation-confetti-fall 2.8s ease-out forwards;
            }

            @keyframes mailbox-envelope-enter {
                0% {
                    opacity : 1;
                    transform : translate(-50% , 180px) scale(1);
                }

                75% {
                    opacity : 1;
                    transform : translate(-50% , 0) scale(0.8);
                }

                100% {
                    opacity : 0;
                    transform : translate(-50% , -10px) scale(0.35);
                }
            }

            .mailbox-envelope {
                animation: mailbox-envelope-enter 2.2s ease-in-out both;
            }

            @media (prefers-reduced-motion: reduce) {
                .invitation-confetti-piece { 
                    animation: none; 
                    opacity: 0; 
                }
            }
        `}</style>

        <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-8 left-1/2 z-0 w-72 -translate-x-1/2 sm:w-96"
        >
            {Array.from({ length: 28 }, (_, index) => (
            <span
                key={index}
                className="invitation-confetti-piece"
                style={{
                left: `${(index * 37) % 100}%`,
                backgroundColor:
                    confettiColors[index % confettiColors.length],
                animationDelay: `${(index % 8) * 0.1}s`,
                }}
            />
            ))}
        </div>
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[10vh] z-0 flex justify-center"
        >
            <div className="relative h-[30vh] w-auto aspect-4000/6023">
                <img
                    src="/art/objects/envelope/envelope-yellow.webp"
                    alt=""
                    className="mailbox-envelope absolute left-1/2 top-[25%] z-10 w-[55%] "
                />

                <img
                    src="/art/objects/post-box/red-mail-letter-box.png"
                    alt=""
                    className="absolute inset-0 z-5 h-full w-full object-contain opacity-75"
                />
            </div>
        </div>

        <div className="mx-auto w-full max-w-xl space-y-7 text-center">
            <header className="space-y-2">
                <h1 className="text-3xl font-semibold font-lora sm:text-3xl">
                    Your invitation is ready
                </h1>
                <p className="text-sm text-white/60">
                    It’s ready to share with your guests.
                </p>
            </header>

            <section className="rounded-3xl bg-linear-to-br from-[#3b281f]/90 to-[#3b281f]/80 p-6 text-left shadow-xl ring-1 ring-white/10 sm:p-8">
            <p className="inline-flex items-center gap-2 rounded-xl bg-emerald-300/10 px-2 py-1.5 text-sm text-emerald-200">
                <BadgeCheck aria-hidden="true" className="h-4 w-4" />
                Created successfully
            </p>
            <p className="mt-2 text-xs px-2 font-medium tracking-[0.18em] text-white/90">
                Invitation for
            </p>
            <h2 className=" wrap-break-word px-1 text-2xl font-bold leading-tight sm:text-3xl">
                {title}
            </h2>
            
            </section>

            

            <div className="space-y-3">
            <button
                type="button"
                onClick={() => void Share()}
                className={`inline-flex min-h-16 w-full items-center justify-center gap-3 rounded-full px-6 text-lg font-semibold text-neutral-950 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 active:scale-[0.98] ${
                shared || copied === "guest"
                    ? "bg-emerald-300"
                    : "bg-white hover:bg-amber-100"
                }`}
            >
                {shared || copied === "guest" ? (
                <Check aria-hidden="true" className="h-5 w-5" />
                ) : (
                <Share2 aria-hidden="true" className="h-5 w-5" />
                )}
                {shared
                ? "Invitation shared"
                : copied === "guest"
                    ? "Guest link copied"
                    : "Share invitation"}
            </button>

            <div className="grid grid-cols-2 gap-3">
                <a
                href={`/i/${id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#3b281f]/90  px-3 text-sm font-medium transition hover:bg-[#3b281f] active:scale-[0.98]"
                >
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Open invitation</span>
                </a>

                <details className="group relative min-w-0">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-center gap-2 rounded-2xl bg-[#3b281f]/90 px-3 text-sm font-medium transition hover:bg-white/15 [&::-webkit-details-marker]:hidden">
                    <CopyIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>{copied ? "Copied" : "Copy a link"}</span>
                    <ChevronDown
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 transition group-open:rotate-180"
                    />
                </summary>

                <div className="absolute right-0 top-full z-20 mt-2 w-60 overflow-hidden rounded-xl bg-neutral-800 p-1 text-left shadow-xl ring-1 ring-white/10">
                    <button
                    type="button"
                    onClick={() => void copyLink("guest")}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm hover:bg-[#3b281f]/90"
                    >
                    <span>Copy guest link</span>
                    {copied === "guest" && (
                        <Check aria-hidden="true" className="h-4 w-4 text-emerald-300" />
                    )}
                    </button>
                    <button
                    type="button"
                    onClick={() => void copyLink("control")}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm hover:bg-[#3b281f]/90"
                    >
                    <span>Copy control-center link</span>
                    {copied === "control" && (
                        <Check aria-hidden="true" className="h-4 w-4 text-emerald-300" />
                    )}
                    </button>
                </div>
                </details>
            </div>
            </div>

            {(viewingProtected || controlProtected) && (
            <p className="text-sm text-amber-200/90">
                Remember your password. There are no accounts, so we can’t recover it.
            </p>
            )}

            <button
            type="button"
            onClick={onAnother}
            className="text-sm text-white/90 underline underline-offset-4 transition hover:text-white"
            >
            Create another invitation
            </button>
        </div>
        </main>
    );
}
