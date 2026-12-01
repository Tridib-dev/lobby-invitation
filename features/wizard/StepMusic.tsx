"use client";

import MusicPicker from "../music/MusicPicker";
import type {  Draft } from "./types";


export default function StepMusic({
    draft,
    update,
} : {
    draft : Draft;
    update : (patch : Partial<Draft>) => void;
}) {
    return (
        <MusicPicker
            value={draft.design.music}
            onChange={(music) => update({
                design : { ...draft.design, music,},
            })}
        />
    );
}