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
        <main className="relative isolate min-h-screen overflow-hidden bg-neutral-900 px-4 py-10 text-white sm:py-16">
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

            @media (prefers-reduced-motion: reduce) {
            .invitation-confetti-piece { animation: none; opacity: 0; }
            }
        `}</style>

        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[-1] h-80 overflow-hidden"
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

        <div className="mx-auto w-full max-w-xl space-y-7 text-center">
            <header className="space-y-2">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                <BadgeCheck aria-hidden="true" className="h-8 w-8" />
            </span>
            <h1 className="text-2xl font-semibold sm:text-3xl">
                Your invitation is ready
            </h1>
            <p className="text-sm text-white/60">
                It’s ready to share with your guests.
            </p>
            </header>

            <section className="rounded-3xl bg-linear-to-br from-white/15 to-white/5 p-6 text-left shadow-xl ring-1 ring-white/10 sm:p-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/55">
                Invitation for
            </p>
            <h2 className="mt-3 wrap-break-word text-2xl font-bold leading-tight sm:text-3xl">
                {title}
            </h2>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-300/10 px-3 py-1.5 text-sm text-emerald-200">
                <BadgeCheck aria-hidden="true" className="h-4 w-4" />
                Created successfully
            </p>
            </section>

            <section className="rounded-2xl bg-white/5 p-5 text-left ring-1 ring-white/10">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white/60">
                Privacy
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                {viewingProtected ? (
                    <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
                ) : (
                    <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />
                )}
                <div>
                    <p className="text-xs text-white/50">Guest viewing</p>
                    <p className="mt-1 font-medium">
                    {viewingProtected ? "Password protected" : "Public"}
                    </p>
                </div>
                </div>

                <div className="flex items-start gap-3">
                {controlProtected ? (
                    <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
                ) : (
                    <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />
                )}
                <div>
                    <p className="text-xs text-white/50">Control center</p>
                    <p className="mt-1 font-medium">
                    {controlProtected
                        ? "Password protected"
                        : "Anyone with the link can manage"}
                    </p>
                </div>
                </div>
            </div>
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
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white/10 px-3 text-sm font-medium transition hover:bg-white/15 active:scale-[0.98]"
                >
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Open invitation</span>
                </a>

                <details className="group relative min-w-0">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-center gap-2 rounded-2xl bg-white/10 px-3 text-sm font-medium transition hover:bg-white/15 [&::-webkit-details-marker]:hidden">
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
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm hover:bg-white/10"
                    >
                    <span>Copy guest link</span>
                    {copied === "guest" && (
                        <Check aria-hidden="true" className="h-4 w-4 text-emerald-300" />
                    )}
                    </button>
                    <button
                    type="button"
                    onClick={() => void copyLink("control")}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm hover:bg-white/10"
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
            className="text-sm text-white/55 underline underline-offset-4 transition hover:text-white"
            >
            Create another invitation
            </button>
        </div>
        </main>
    );
}