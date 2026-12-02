"use client";

import { formatWhen } from "@/src/cards/format";
import CardPanel from "../card/CardPanel";
import CardPicker from "../card/CardPicker";
import { Draft } from "./types";

export default function StepCard({
  draft,
  update,
  controlsOnly = false,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  controlsOnly?: boolean;
}) {
    const parsedDate = Date.parse(draft.startsAtLocal)
    const DateText = Number.isNaN(parsedDate) ? "Date and Time" : formatWhen(new Date(parsedDate).toISOString());

    const cardTexts = {
        guest : "Dear guest",
        title : draft.title.trim() || "Your Event",
        date : DateText,
        location : draft.location || "",
        note : draft.message || "",
        host : draft.hostName || "",
    };

    function selectCard(cardLayout : string | undefined) {
        update({
            design : {
                ...draft.design,
                cardLayout
                ,
            },
        });
    }

    if (controlsOnly) {
        return (
            <CardPicker
            value={draft.design.cardLayout}
            onChange={selectCard}
            />
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,1.5fr)_380px] lg:items-start lg:gap-6">
            <section className="flex min-h-0 flex-col lg:sticky lg:top-6 lg:block lg:self-start">
                <h1 className="mb-4 text-xl font-semibold">Invitation Card</h1>

                <div className="sticky top-0 z-10 mx-auto h-[104dvh] min-h-70 max-h-110 w-full overflow-hidden rounded-2xl bg-neutral-950 py-1 lg:static lg:h-[min(70dvh,620px)] lg:min-h-0 lg:max-h-none">
                    <CardPanel
                        id={draft.design.cardLayout}
                        texts={cardTexts}
                        showStatus 
                    />
                </div>

                {/* /mobile thiingy */}
                <div className="relative z-10 mt-4 py-3 lg:hidden">
                    <CardPicker
                        value={draft.design.cardLayout}
                        onChange={selectCard}
                    />
                </div>
            </section>


            {/* Desktop thingyy */}
            <aside className="hidden pr-2 lg:block">
                <h2 className="mb-3 font-medium">Choose a template</h2>
                <CardPicker 
                    value={draft.design.cardLayout}
                    onChange={selectCard}
                />
            </aside>
        </div>
    ); 
}
