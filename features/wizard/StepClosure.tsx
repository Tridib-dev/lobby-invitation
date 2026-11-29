"use client";

import type { ClosureDesign } from "@/src/lib/projectsClient";
import {
    WAX_SEALS,
    RIBBON_COLORS,
    TAPE_COLORS,
} from "@/src/envelopes/closures";
import type { Draft } from "./types";
import { color } from "motion";

const SHAPES = [ "classic" , "heart" , "butterfly" , "lotus" ] as const;
type WaxShape = (typeof SHAPES)[number];

const selectedClass = "rounded-xl border border-white bg-white/10 p-3 text-left";
const optionClass = "rounded-lg border border-white/20 p-2 text-left hover:border-white/60"

export default function StepClosure({
    draft,
    update,
} : {
    draft : Draft,
    update : (patch : Partial<Draft>) => void
}) {
    const closure : ClosureDesign = draft.design.closure ?? {
        kind : "wax",
        shape : "classic",
        color : WAX_SEALS.classic.colors[0].id,
        emblem : WAX_SEALS.classic.emblems[0],
    }

    function setClosure(next : ClosureDesign) {
        update({
            design : {
                ...draft.design,
                closure : next,
            },
        });
    }

    const shape: WaxShape = closure.kind === "wax" ? closure.shape : "classic" ;
    const waxOptions = WAX_SEALS[shape];

    return (
        <div className="space-y-6">
            <section className="space-y-2">
            <h2 className="font-medium">Choose a closure</h2>

            <div className="grid grid-cols-3 gap-2">
                <button
                type="button"
                className={closure.kind === "wax" ? selectedClass : optionClass}
                onClick={() =>
                    setClosure({
                    kind: "wax",
                    shape: "classic",
                    color: WAX_SEALS.classic.colors[0].id,
                    emblem: WAX_SEALS.classic.emblems[0],
                    })
                }
                >
                Wax seal
                </button>

                <button
                type="button"
                className={closure.kind === "ribbon" ? selectedClass : optionClass}
                onClick={() =>
                    setClosure({ kind: "ribbon", color: RIBBON_COLORS[0].id })
                }
                >
                Ribbon
                </button>

                <button
                type="button"
                className={closure.kind === "tape" ? selectedClass : optionClass}
                onClick={() =>
                    setClosure({ kind: "tape", color: TAPE_COLORS[0].id })
                }
                >
                Tape
                </button>
            </div>
            </section>

            {closure.kind === "wax" && (
            <>
                <section className="space-y-2">
                <h2 className="font-medium">Seal shape</h2>
                <div className="grid grid-cols-2 gap-2">
                    {SHAPES.map((id) => (
                    <button
                        key={id}
                        type="button"
                        className={shape === id ? selectedClass : optionClass}
                        onClick={() =>
                        setClosure({
                            kind: "wax",
                            shape: id,
                            color: WAX_SEALS[id].colors[0].id,
                            emblem: WAX_SEALS[id].emblems[0],
                        })
                        }
                    >
                        {WAX_SEALS[id].label}
                    </button>
                    ))}
                </div>
                </section>

                <section className="space-y-2">
                <h2 className="font-medium">Seal color</h2>
                <div className="grid grid-cols-3 gap-2">
                    {waxOptions.colors.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={closure.color === item.id ? selectedClass : optionClass}
                        onClick={() => setClosure({ ...closure, color: item.id })}
                    >
                        <span
                        className="mb-2 block h-6 rounded"
                        style={{ backgroundColor: item.hex }}
                        />
                        <span className="text-sm">{item.name}</span>
                    </button>
                    ))}
                </div>
                </section>

                <section className="space-y-2">
                <h2 className="font-medium">Seal emblem</h2>
                <div className="grid grid-cols-3 gap-2">
                    {waxOptions.emblems.map((emblem) => (
                    <button
                        key={emblem}
                        type="button"
                        className={closure.emblem === emblem ? selectedClass : optionClass}
                        onClick={() => setClosure({ ...closure, emblem })}
                    >
                        {emblem}
                    </button>
                    ))}
                </div>
                </section>
            </>
            )}

            {closure.kind === "ribbon" && (
            <section className="space-y-2">
                <h2 className="font-medium">Ribbon color</h2>
                <div className="grid grid-cols-2 gap-2">
                {RIBBON_COLORS.map((item) => (
                    <button
                    key={item.id}
                    type="button"
                    className={closure.color === item.id ? selectedClass : optionClass}
                    onClick={() => setClosure({ ...closure, color: item.id })}
                    >
                    <span
                        className="mb-2 block h-6 rounded"
                        style={{ backgroundColor: item.hex }}
                    />
                    {item.name}
                    </button>
                ))}
                </div>
            </section>
            )}

            {closure.kind === "tape" && (
            <section className="space-y-2">
                <h2 className="font-medium">Tape color</h2>
                <div className="grid grid-cols-2 gap-2">
                {TAPE_COLORS.map((item) => (
                    <button
                    key={item.id}
                    type="button"
                    className={closure.color === item.id ? selectedClass : optionClass}
                    onClick={() => setClosure({ ...closure, color: item.id })}
                    >
                    <span
                        className="mb-2 block h-6 rounded"
                        style={{ backgroundColor: item.hex }}
                    />
                    {item.name}
                    </button>
                ))}
                </div>
            </section>
            )}
        </div>
    );
}