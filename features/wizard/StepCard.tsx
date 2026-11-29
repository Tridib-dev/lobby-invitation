"use client";

import CardPicker from "../card/CardPicker";
import { Draft } from "./types";

export default function StepCard({
    draft,
    update,
} : {
    draft : Draft;
    update : (patch : Partial<Draft>) => void;
}) {
    return (
        <section className="space-y-2">
            <h2 className="font-medium text-white">Choose your invitation card</h2>
            <CardPicker
                value={draft.design.cardLayout}
                onChange={(cardLayout) => 
                    update({
                        design : { ...draft.design , cardLayout }
                    })
                }
            />
        </section>
    );
}