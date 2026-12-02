"use client";

import { useMemo, useState } from "react";
import InviteExperience from "@/components/InviteExperience";
import type { Draft } from "../wizard/types";
import CardPanel from "../card/CardPanel";
import { formatWhen } from "@/src/cards/format";
import { RotateCcw } from "lucide-react";


const SAMPLE_DATE = "2026-12-05T13:00:00.000Z";

export default function DesignPreview({
  draft,
  view = "envelope",
}: {
  draft: Draft;
  view?: "envelope" | "closure" | "card";
}) {
    const [previewVersion, setPreviewVersion] = useState(0);
    const startsAt = useMemo(() => {
        const t = Date.parse(draft.startsAtLocal);
        return Number.isNaN(t) ? SAMPLE_DATE : new Date(t).toISOString();
    },[draft.startsAtLocal])

    const project = useMemo(
        () => ({
            title : draft.title.trim() || "Your Event",
            location : draft.location,
            hostName : draft.hostName,
            message : draft.message,
            startsAt,
            design : draft.design,
        }),
        [draft.title , draft.location , draft.hostName , draft.message , startsAt , draft.design],
    );

    const texts = useMemo(
        () => ({
            guest : "Dear Guest",
            title : draft.title.trim() || "Your event",
            date : formatWhen(startsAt),
            location : draft.location,
            note : draft.message,
            host : draft.hostName,
        }),
        [draft.title , draft.location ,draft.message , draft.hostName , startsAt],
    );

    const tabClass = (on : boolean) => `rounded-full px-3 py-1 ${on ? "bg-white text-black" : "text-white"}`;

    return (
        <div style={{ position : "relative" , width : "100%" , height : "100%" }}>
            {view === "card" ? (
                <CardPanel id={draft.design.cardLayout} texts={texts} showStatus />
            ) : (
                <InviteExperience
                    key={previewVersion}
                    invite={project}
                    fill
                    showClosure
                />
            )}
            {view !== "card" && (
                <button
                    type="button"
                    onClick={() => setPreviewVersion((version) => version + 1)}
                    aria-label="Replay envelope preview"
                    title="Replay envelope preview"
                    className="absolute right-3 top-3 z-30 inline-flex items-center gap-2 rounded-xl bg-neutral-900/85 px-3 py-2 text-sm text-white shadow-lg backdrop-blur transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <RotateCcw aria-hidden="true" className="h-4 w-4" />
                    <span>Replay</span>
                </button>
            )}
        </div>
    );
}
