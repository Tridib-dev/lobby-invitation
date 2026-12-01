import { color } from "motion";

export type WaxShape = "classic" | "heart" | "butterfly" | "lotus"

export type WaxColor = {
    id  : string;
    name : string;
    hex : string;
    shade : string;
    metal?: number; 
};

export const WAX_SEALS : Record<WaxShape , { label : string; colors : readonly WaxColor[]; emblems : readonly string[] }> = {
    classic : {
        label : "Classic round",
        colors : [
            { id : "burgundy" , name : "Burgundy" , hex : "#630e1b" , shade : "#2d060c" },
            { id : "gold" , name : "Antique Gold" , hex : "#c9a24a" , shade : "#725318" , metal : 0.4 },
            { id : "navy" , name : "Navy" , hex : "#24427a" , shade : "#0d1d40" },
        ],
        emblems : ["crown" , "laurel" , "star" , "sun" , "rings"],
    },
    heart : {
        label : "Heart",
        colors : [
            { id : "rose" , name : "Rose pink" , hex : "#d9567a" , shade : "#8a2243" },
            { id : "crimson" , name : "Crimson" , hex : "#b0172e" , shade : "#580813" },
            { id : "gold" , name : "Antique Gold" , hex : "#c9a24a" , shade : "#725318" , metal : 0.4 },
        ],
        emblems : ["heart" , "rings" , "flower" , "infinity" , "star"],
    },
    butterfly : {
        label : "Butterfly",
        colors : [
            { id : "lavender" , name : "Lavender" , hex : "#a98bd6" , shade : "#5b3a92" },
            { id : "teal" , name : "Teal" , hex : "#1f8a8a" , shade : "#0b4545" },
            { id : "gold" , name : "Antique Gold" , hex : "#c9a24a" , shade : "#725318" , metal : 0.4 },
        ],
        emblems : ["flower" , "leaf" , "star" , "moon" , "sparkle"],
    },
    lotus : {
        label : "Lotus",
        colors : [
            { id : "lotus-pink" , name : "Lotus Pink" , hex : "#e57aa8" , shade : "#932d5c" },
            { id : "pearl" , name : "Pearl white" , hex : "#efe9dd" , shade : "#a39a86" },
            { id : "jade" , name : "Jade" , hex : "#3f9a79" , shade : "#18563f" },
        ],
        emblems : ["lotus" , "mandala" , "sun" , "moon" , "star"],
    },
};


export const TAPE_COLORS = [
    { id: "clear", name: "Clear", hex: "#f3f6f9" },
    {id : "ivory" , name: "Ivory" , hex : "#f5efe2"},
    {id : "sage" , name: "Sage" , hex : "#4d7d57"},
    {id : "burgandy" , name: "Burgandy" , hex : "#630e1b"},
] as const;


export function getWaxColor(shape : WaxShape , colorId : string) {
    const list = WAX_SEALS[shape].colors;
    return list.find((color) => color.id === colorId) ?? list[0];
}

export function getWaxSealColor(shape : keyof typeof WAX_SEALS , colorId : string) {
    return getWaxColor(shape,colorId).hex; 
}
