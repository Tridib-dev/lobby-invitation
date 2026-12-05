

export type PatternEntry = {
    id : string;
    name : string;
    src : string;
    tiles : number;
    opacity : number;
    blend : GlobalCompositeOperation;
} ; 



export type FlapEntry = PatternEntry & { as : "motif" | "tile" , tint?: string};

export const BODY_PATTERNS : readonly PatternEntry[] = [
    {id : "embroidery" , name: "Embroidery" , src : "/patterns/bodyPattern/embroidery-pattern.webp" , tiles : 0.6 , opacity : 0.35 , blend : "overlay"}, 
    {id : "embroidery-line" , name: "Embroidery line" , src : "/patterns/bodyPattern/embroidery-pattern.webp" , tiles : 6 , opacity : 0.5 , blend : "multiply"}, 
    {id : "snowflake" , name: "Embossed snowflake" , src : "/patterns/bodyPattern/embossed-snowflake.webp" , tiles : 2 , opacity : 0.45 , blend : "multiply"}, 
    {id : "brand-design" , name: "Brand Design" , src : "/patterns/bodyPattern/brand-design-patterns.webp" , tiles : 2 , opacity : 0.4 , blend : "overlay"}, 
    {id : "flattened" , name: "Flattened master" , src : "/patterns/bodyPattern/flattened-master.webp" , tiles : 2 , opacity : 0.4 , blend : "overlay"}, 
    {id : "paisely" , name: "Paisely" , src : "/patterns/bodyPattern/paisely-art-directory-svg-vector.webp" , tiles : 2 , opacity : 0.4 , blend : "overlay"}, 
    {id : "pinwheel" , name: "Pinwheel" , src : "/patterns/bodyPattern/pinwheel.webp" , tiles : 2 , opacity : 0.4 , blend : "overlay"},
    { id : "borders" , name : "Borders" , src : "/patterns/bodyPattern/borders-svg-vector.webp" , tiles : 1 , opacity : 0.6 , blend : "multiply" }, 
] ;

export const FLAP_PATTERNS : readonly FlapEntry[] = [
    { id : "starry" , name : "Starry" , as : "motif" , tint : "#c9a24a" ,src : "/patterns/flapPatterns/starry-svg-vector.webp" , tiles : 1 , opacity : 1 , blend : "screen" },
    { id : "motif-2" , name : "Motif" , as : "motif" , tint : "#c9a24a" , src : "/patterns/flapPatterns/motif-2-svg-vector.webp" , tiles : 1 , opacity : 1 , blend : "screen" },
    { id : "mirrored" , name : "Mirrored tile" , as : "tile" , src : "/patterns/flapPatterns/mirrored-tile.webp" , tiles : 3 , opacity : 0.5 , blend : "overlay" },
    { id : "paisley-flap" , name : "Paisley" , as : "tile" , src : "/patterns/flapPatterns/paisely-svg-vector.webp" , tiles : 2 , opacity : 0.5 , blend : "overlay" },
];

export const ENVELOPE_COLORS = [
    {id : "ivory" , name : "Ivory" , hex : "#f3ead8" },
    {id : "cream" , name : "Cream" , hex : "#fffaf0" },
    {id : "kraft" , name : "Kraft" , hex : "#c49a6c" },
    {id : "blush" , name : "Blush" , hex : "#e8c4c0" },
    {id : "rose" , name : "Rose" , hex : "#b04a63" },
    {id : "burgandy" , name : "Burgandy" , hex : "#450c19" },
    {id : "wine" , name : "Wine" , hex : "#5a1424" },
    {id : "forest" , name : "Forest" , hex : "#1f3a2c" },
    {id : "sage" , name : "Sage" , hex : "#8fae96" },
    {id : "celadon" , name : "Celadon" , hex : "#d5f5e3" },
    {id : "navy" , name : "Navy" , hex : "#1f2a44" },
    {id : "charcoal" , name : "Charcoal" , hex : "#2b2b2b" },
    {id : "gold" , name : "Gold" , hex : "#c9a24a" },
    {id : "lavender" , name : "Lavender" , hex : "#a98bd6" },
] as const;

export function findBodyPattern(id?: string) {
    return BODY_PATTERNS.find((p) => p.id === id);
}

export function findFlapPattern(id ?: string) {
    return FLAP_PATTERNS.find((p) => p.id === id);
}