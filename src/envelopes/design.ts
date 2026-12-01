import { Design } from "../lib/projectsClient";
import { findBodyPattern, findFlapPattern } from "./patterns";
import { getEnvelopeTheme , type EnvelopeTheme } from "./theme";

export const ACCENTS = [
    {id : "rose" , name : "Rose" , hex : "#ec3750"},
    {id : "gold" , name : "Gold" , hex : "#b8923f" },
    {id : "emerald" , name : "Emerald" , hex : "#1f7a5a" },
    {id : "sapphire" , name : "Sapphire" , hex : "#2c4f9e" },
    {id : "plum" , name : "Plum" , hex : "#6b2d5c" },
    {id : "charcoal" , name : "Charcoal" , hex : "#2b2b2b" },
] as const ;


export const SEALS = [
    { id : "sprig" , name : "Sprig" , emblem : "sprig" },
    { id : "rose" , name : "Rose" , emblem : "🌹" },
    { id : "party" , name : "Party" , emblem : "🎉" },
    { id : "ring" , name : "Ring" , emblem : "💍" },
] as const ;


export function accentHex(id?: string) : string | undefined {
    return ACCENTS.find((a) => a.id === id)?.hex;
}

export function buildTheme(design?: Partial<Design> | null) : EnvelopeTheme {
    const base = getEnvelopeTheme(design?.theme ?? "wedding");
    let theme : EnvelopeTheme = base;

    if(design?.bodyColor) theme = { ...theme , paper : design.bodyColor };
    const body = findBodyPattern(design?.bodyPattern);

    if(body) {
        theme = {
            ...theme , 
            paperPattern : { kind : "image" , src : body.src , tiles : body.tiles  , opacity : body.opacity , blend : body.blend , color : "#000" }
        };
    }

    if(design?.flapColor) theme = { ...theme , flapPaper : design.flapColor };

    const art = findFlapPattern(design?.flapPattern);

    if(art) {
        theme = art.as === "motif" 
            ? { ...theme , flapMotif : {src : art.src , height : 0.85 , y : 0.42 , opacity : 1 , tint : art.tint , blend : art.blend, raised : true }} 
            : { ...theme , flapMotif : undefined , flapPattern : { kind : "image" , src : art.src , tiles : art.tiles , opacity : art.opacity , blend : art.blend , color : "#000" } };

    }

    if(design?.flapShape) theme = {...theme , flap : design.flapShape };

    const seal = SEALS.find((s) => s.id === design?.seal);
    if(seal) theme = { ...theme  , seal  : { ...theme.seal , emblem : seal.emblem }};
    return theme;
}