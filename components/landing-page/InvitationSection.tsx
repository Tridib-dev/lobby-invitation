"use client";
import Link from "next/link";
import React, { Fragment , useEffect , useState } from "react";

export type InvitationSectionProps = {
    id : string;
    title : string;
    viewing : string;
    control : string;
    createdAt : number;
};

const INK = "#2b2622";

const PALETTE = [
{ body: "#f6ead6", flap: "#ead6b8" }, 
{ body: "#f4d6d6", flap: "#e8bcbc" }, 
{ body: "#f6e7a8", flap: "#e8d27e" },
{ body: "#cfe2c6", flap: "#b4cfa8" }, 
{ body: "#cfe1ee", flap: "#b0cde2" }, 
{ body: "#ddd2ef", flap: "#c5b7e0" },
{ body: "#f8d9c0", flap: "#efc09b" },
];

const hash = (s : string) => [...s].reduce((a , c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);


function Card({
    item,
    href
} : {
    item : InvitationSectionProps;
    href : string;
}) {
    const h = hash(item.id);
    const col = PALETTE[h % PALETTE.length];
    const tag : React.CSSProperties = {
        border : "2px dashed rgba(43,38,34,0.45)" , background : "#fffaf0" , padding : "1px 8px" , fontSize : 11 , fontWeight : 700 , borderRadius : 3,
    };

    return (
        <Link
            href={href}
            className="relative block aspect-3/2 overflow-hidden rounded-md transition duration-200 hover:-translate-y-1.5 hover:rotate-0"
            style={{ 
                background: col.body, 
                color: INK, 
                rotate: `${((h % 5) - 2) * 0.8}deg`, 
                boxShadow: "0 8px 18px rgba(43,38,34,0.18), inset 0 0 0 1px rgba(43,38,34,0.08)" 
            }}
        >
            <div 
                style={{ 
                    position: "absolute", 
                    inset: "0 0 auto 0", 
                    height: "52%", 
                    background: col.flap, 
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)", 
                    filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.15))",
                }} 
            />
            <div className="absolute inset-x-4 bottom-3 flex flex-col items-center gap-2">
                <h3 
                    className="m-0 max-w-full truncate text-lg font-semibold" 
                    style={{
                        fontFamily: "var(--font-lora), serif"
                    }}
                >
                    {item.title}
                </h3>
                <div className="flex gap-2">
                    <span style={tag}>View · {item.viewing}</span>
                    <span style={tag}>Edit · {item.control}</span>
                </div>
            </div>
        </Link>
    );
}


function usePerPaper() {
    // Keep the server/first client render valid; the media query refines this after mount.
    const [n , setN] = useState(2);

    useEffect(() => {
        const lg = matchMedia("(min-width: 1024px)");
        const md = matchMedia("(min-width: 640px)");
        const f = () => setN(lg.matches ? 6 : md.matches ? 4 : 2);
        f();
        lg.addEventListener("change",f);
        md.addEventListener("change",f);
        
        return () => { 
            lg.removeEventListener("change" , f);
            md.removeEventListener("change" , f);
        };
    }, []);

    return n;
}


export default function InvitationSection({
    title,
    blurb,
    items,
    hrefPrefix,
    paged = false,
    cta,
    empty,
} :{
    title: string;
    blurb?: string;
    items : InvitationSectionProps[];
    hrefPrefix: string;
    paged?: boolean;
    cta?: {
        href : string;
        label : string; 
    }
    empty?: React.ReactNode;
}) {
    const per = usePerPaper();
    const [page , setPage] = useState(0);
    const sorted = [...items].sort((a,b) => b.createdAt - a.createdAt);
    const pages = paged ? Math.max(1, Math.ceil(sorted.length / Math.max(1, per))) : 1;
    const cur = Math.min(page,pages - 1);
    const shown = paged ? sorted.slice(cur * per, cur * per + per) : sorted.slice(0, 6);

    const nav = (disabled : boolean) : React.CSSProperties => ({
        border: `2px solid ${INK}`, 
        borderRadius: 999, 
        padding: "8px 18px", 
        fontWeight: 700, 
        color: INK,
        background: "#fffaf0", 
        opacity: disabled ? 0.35 : 1, 
        cursor: disabled ? "default" : "pointer",
    });

    return (
        <section 
            className="relative z-2 mx-auto w-[min(92%,1100px)] py-[8vh]" 
            style={{ color: INK }}
        >
            <style>
                {
                    `@keyframes inv-in{
                        from{
                            opacity:0;
                            transform:translateY(14px);
                        } to {
                            opacity:1;
                            transform:none;
                        }
                    }
                `}</style>
            <h2 
                className="m-0 text-center text-4xl font-semibold sm:text-5xl" 
                style={{ 
                    fontFamily: "var(--font-lora), serif" 
                }}
            >
                    {title}
            </h2>


            {blurb && (
                <p className="mx-auto mb-10 mt-3 max-w-xl text-center text-lg">{blurb}</p>
            )}

            {shown.length === 0 ? (
                <div className="mt-10 text-center">{empty}</div>
            ) : (
                <div 
                    key={cur} 
                    className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3" 
                    style={{ 
                        animation: "inv-in .4s ease both" 
                    }}
                >
                    {shown.map((it) => <Card key={it.id} item={it} href={`${hrefPrefix}/${it.id}`} />)}
                </div>
            )}
            

            {paged && pages > 1 && (
                <div className="mt-10 flex flex-col items-center gap-5">
                    <div 
                        role="tablist" 
                        aria-label="Pages" 
                        className="flex items-center"
                    >
                        {Array.from({ length: pages }, (_, i) => (
                            <Fragment key={i}>
                                {i > 0 && (
                                    <span 
                                        className="h-0.75 w-8 rounded sm:w-14" 
                                        style={{ 
                                            background: i <= cur ? INK : "rgba(43,38,34,0.2)", 
                                            transition: "background .3s" 
                                        }} 
                                    />
                                )}
                                <button
                                    role="tab" 
                                    aria-selected={i === cur} 
                                    aria-label={`Page ${i + 1}`} 
                                    onClick={() => setPage(i)}
                                    className="h-3.5 w-3.5 rounded-full transition"
                                    style={{ 
                                        background: i === cur ? INK : "transparent", 
                                        border: `2px solid ${INK}`, 
                                        transform: i === cur ? "scale(1.25)" : "none", 
                                    }}
                                />
                            </Fragment>
                        ))}
                    </div>
                    <div className="flex items-center gap-4">
                        <button 
                            style={nav(cur === 0)} 
                            disabled={cur === 0} 
                            onClick={() => setPage(cur - 1)}
                        >
                            ← Previous
                        </button>
                        <span className="text-sm font-semibold">{cur + 1} / {pages}</span>
                        <button 
                            style={nav(cur === pages - 1)} 
                            disabled={cur === pages - 1} 
                            onClick={() => setPage(cur + 1)}
                        >
                            Next →
                        </button>
                    </div>
                </div>
            )}

            {cta && (
                <div className="mt-12 text-center">
                    <Link 
                        href={cta.href} 
                        className="inline-block rounded-full px-8 py-3.5 font-bold transition hover:-translate-y-0.5" 
                        style={{ 
                            background: INK, 
                            color: "#fbf6ec", 
                            boxShadow: "0 6px 0 rgba(43,38,34,0.25)" 
                        }}
                    >
                        {cta.label}
                    </Link>
                </div>
            )}
        </section>
    );
}
