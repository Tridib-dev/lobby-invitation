"use client";


import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { Design } from "@/src/lib/projectsClient";
import { accentHex, buildTheme } from "@/src/envelopes/design";
import { useCardSpec } from "@/features/card/useCardSpec";
import { formatWhen } from "@/src/cards/format";
import { useImagePreload } from "@/features/card/useImagePreload";
import { specUrls } from "@/src/cards/spec";
import { useAudioLoop } from "@/features/music/useLoopAudio";
import NowPlaying from "@/features/music/NowPlaying";
import { getWaxSealColor , TAPE_COLORS } from "@/src/envelopes/closures";
import { RotateCcw } from "lucide-react";


const Envelope3D = dynamic(() => import ("@/components/envelope3d/Envelope3d"), {
    ssr : false,
});


type Shown = {
    title : string;
    location?: string | null;
    hostName?: string | null;
    message?: string | null;
    startsAt: string ;
    design?: Design | null;
};


export default function InviteExperience({
  invite,
  fill,
  showClosure = true,
  showReplay = false,
}: {
  invite: Shown;
  fill?: boolean;
  showClosure?: boolean;
  showReplay ?: boolean;
}) {
    const { title , location , message , hostName , startsAt , design } = invite;
    const [replayKey , setReplayKey] = useState(0);
    const theme = useMemo(() => buildTheme(design) , [design]);
    const accent = accentHex(design?.accent);
    const cardId = design?.cardLayout;
    const { spec } = useCardSpec(cardId);
    useImagePreload(spec ? specUrls(spec) : []);

    const when = useMemo(() => formatWhen(startsAt) , [startsAt]);

    const music= design?.music;
    const sound = useAudioLoop(music?.trackId , music?.start , music?.end);
    
    const letter = useMemo(
        () => ({
            guest : "Dear Guest",
            title,
            date : when,
            location : location ?? "",
            note : message ?? "",
            blank : !!spec,
        }),
        [title , location , message , when , spec],
    );

    const texts = useMemo(
        () => ({
            guest : "Dear guest",
            title,
            date : when,
            location : location ?? "",
            note : message ?? "",
            host : hostName ?? "",
        }),
        [title , when , location , message , hostName]
    )

    const closure = design?.closure;

    const [opening , setOpening] = useState(false);
    const instruction = closure?.kind === "tape" ? "Tap the tape to open your invitation" : "Tap the seal to open your invitation";

    const waxSeal = closure?.kind === "wax" ? { 
        kind : "wax" as const,
        shape : closure.shape,
        color : getWaxSealColor(closure.shape , closure.color),
        emblem : closure.emblem,
    } : undefined;

    const tapeColor = closure?.kind === "tape" ? TAPE_COLORS.find((item) => item.id === closure.color)?.hex ?? TAPE_COLORS[0].hex : undefined
    return (
        <div style={{ position: "relative", width: "100%", height: fill ? "100%" : undefined }}>
            <Envelope3D
                key={replayKey}
                theme={theme}
                letter={letter}
                cardSpec={spec}
                cardTexts={texts}
                accent={accent}
                fill={fill}
                onOpenStart={() => {
                    setOpening(true);
                    sound.play();
                }}
                waxSeal={showClosure ? waxSeal : undefined}
                tapeColor={showClosure ? tapeColor : undefined}
            />  
               
            {showReplay && (
                <button 
                    type="button"
                    onClick={() =>  {
                        sound.stop();
                        setOpening(false);
                        setReplayKey((key) => key + 1);
                    }}
                    aria-label="Replay invitation"
                    title="Replay invitation"
                    className="absolute left-4 top-4 z-30 inline-flex items-center gap-2 rounded-xl bg-neutral-900/85 px-3 py-2 text-sm text-white shadow-lg backdrop-blur transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <RotateCcw  aria-hidden="true" className="h-4 w-4" />
                    <span>Replay</span>
                </button>
            )}
            {showClosure && !opening && (
                <p className="pointer-events-none absolute inset-x-0 bottom-6 z-20 px-4 text-center text-sm text-white/80 drop-shadow-[0_1px_3px_rgba(0,0,0,1)]">
                    {instruction}
                </p>
            )}

            {sound.playing && music && (
                <NowPlaying music={music} muted={sound.muted} appleUrl={sound.appleUrl} onToggleMute={sound.toggleMute} getProgress={sound.getProgress} />
            )}       
        </div>
    );
}
