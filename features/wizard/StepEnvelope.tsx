"use client";

import { ACCENTS } from "@/src/envelopes/design";
import { ENVELOPE_THEMES } from "@/src/envelopes/theme";
import type { Design } from "@/src/lib/projectsClient";
import type { Draft } from "./types"; 

const pick = (slected : boolean) => 
    `rounded-xl border p-2 text-left transition ${slected ? "border-white bg-white/10" : "border-white/15 hover:border-white/40"}`;

export default function StepEnvelope({
    draft,
    update,
} : {
    draft : Draft;
    update : (patch : Partial<Draft>) => void;
}) {
    function setDesign(patch : Partial<Design>) {
        update({
            design : {
                ...draft.design,
                ...patch,
            },
        });
    }

    return(
        <div className="space-y-6">
            <section className="space-y-2">
                <h2 className="font-medium text-white">Envelope style</h2>

                <div className="grid grid-cols-2 gap-2">
                    {ENVELOPE_THEMES.map((theme) => (
                        <button
                            type="button"
                            key={theme.id}
                            onClick={() => setDesign({ theme : theme.id })}
                            className={pick(draft.design.theme === theme.id)}
                        >
                            <span className="flex gap-1">
                                {[theme.paper , theme.flapPaper ?? theme.paper , theme.liner].map((color , index) => (
                                    <span key={index} className="h-5 w-5 rounded-full border border-white/20" style={{ backgroundColor : color }} />
                                ),
                            )}
                            </span>

                            <span className="mt-0.5 block text-sm text-white">{theme.name}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="space-y-2">
                <h2 className="font-medium text-white">Accent color</h2>

                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        className={pick(!draft.design.accent)}
                        onClick={() => setDesign({ accent : undefined })}
                    >
                        Default
                    </button>

                    {ACCENTS.map((accent) => (
                        <button
                            key={accent.id}
                            type="button"
                            onClick={() => setDesign({ accent : accent.id })}
                            className={pick(draft.design.accent === accent.id )}
                        >
                            <span className="block h-5 w-full rounded-md" style={{ backgroundColor : accent.hex }} />
                            <span className="mt-1 block text-sm text-white">{accent.name}</span>
                        </button>
                    ))}
                </div>
            </section>
        </div>
    );
}