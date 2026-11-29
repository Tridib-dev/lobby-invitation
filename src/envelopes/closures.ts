export const WAX_SEALS = {
    classic : {
        label : "Classic round",
        colors : [ 
            {id : "burgandy" , name: "Burgandy" , hex : "#630e1b"},
            {id : "gold" , name : "Antique Gold" , hex :"#c9a24a"},
            {id : "navy" , name: "Navy" , hex :"#24427a"},
        ],
        emblems : ["monogram","crown","laurel","star","sun","rings"],
    },
    heart : {
        label : "Heart",
        colors :[
            {id : "rose" , name : "Rose pink" , hex : "#d9567a" },
            {id : "crimson" , name : "Crimson Red" , hex : "#d9567a" },
            {id : "gold" , name : "Antique Gold" , hex : "#c9a24a" },
        ],
        emblems : ["heart" , "rings" , "flowers" , "monogram" , "infinity" , "star"],
    },
    butterfly : {
        label : "Butterfly",
        colors : [
            { id : "lavender" , name : "Lavender" , hex : "#a98bd6" },
            { id : "teal" , name : "Teal" , hex : "#a98bd6" },
            { id : "gold" , name : "Antique Gold" , hex : "#c9a24a" },
        ],
        emblems : ["flower","leaf","star" , "monogram" , "moon" , "sparkle"],
    },
    lotus : {
        label : "Lotus",
        colors : [
            {id : "lotus-pink" , name: "Lotus Pink" , hex : "#e57aa8" },
            {id : "pearl" , name: "Pearl-white" , hex : "#efe9dd" },
            {id : "jade" , name: "Jade" , hex : "#3f9a79" },
        ],
        emblems : ["lotus","mandala","sun","moon","monogram","star"],
    },
} as const;

export const RIBBON_COLORS = [
    {id : "Champagne" , name: "Champagne" , hex : "#e6bd64"},
    {id : "ivory" , name: "Ivory" , hex : "#f5efe2"},
    {id : "burgandy" , name: "Burgandy" , hex : "#8f0f36"},
    {id : "sage" , name: "Sage" , hex : "#4d7d57"},
] as const;

export const TAPE_COLORS = [
    { id: "clear", name: "Clear", hex: "#f3f6f9" },
    {id : "ivory" , name: "Ivory" , hex : "#f5efe2"},
    {id : "sage" , name: "Sage" , hex : "#4d7d57"},
    {id : "burgandy" , name: "Burgandy" , hex : "#630e1b"},
] as const;

export function getWaxSealColor(shape : keyof typeof WAX_SEALS , colorId : string) {
    return WAX_SEALS[shape].colors.find((color) => color.id === colorId)?.hex ?? WAX_SEALS[shape].colors[0].hex;
}