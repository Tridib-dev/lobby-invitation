"use client";
import Link from "next/link";
import React, { Fragment , useEffect , useState } from "react";
import ProjectCard , { ProjectCardSkeleton } from "@/features/community/ProjectCard";


export type InvitationSectionProps = {
    id : string;
    title : string;
    viewing : string;
    control?: string;
    createdAt : number;
};

const INK = "#2b2622";


function usePerPaper() {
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
    loading=false,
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
    loading?: boolean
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
                <p className={`mx-auto mt-3 max-w-xl text-center text-lg ${
                        !loading && shown.length === 0 ? "mb-2" : "mb-10"
                    }`}
                >{blurb}</p>
            )}

            {loading ? (
                <div
                    className="mt-10 grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-3"
                    aria-busy='true'
                    aria-label="loading invitations"
                >
                    {Array.from({ length : paged ? per : 6 }, (_, index) => (
                        <ProjectCardSkeleton key={index} />
                    ))} 
                </div>
            ) : shown.length === 0  ? (
                <div className="mt-[-30]">
                    {empty}
                </div>
            ) : (
                <div 
                    key={cur}
                    className="grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-3"
                    style={{
                        animation : 'inv-in .4s ease both'
                    }}
                >
                    {shown.map((it) => (
                        <ProjectCard
                            key={it.id}
                            id={it.id}
                            title={it.title}
                            visibility={it.viewing === "Password" ? "private" : "public"}
                            manageAccess={
                                it.control 
                                    ?   it.control === "Password"
                                            ?   "password"
                                            :   "public" 
                                    :   undefined
                            }
                            href={`${hrefPrefix}/${it.id}`}
                        />
                    ))}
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
