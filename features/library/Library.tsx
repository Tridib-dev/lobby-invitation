"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import InputBox from "@/components/InputBox";
import { KEY , removeMine , type SavedProject } from "@/src/lib/myProjects";
import ProjectCard, { ProjectCardSkeleton } from "../community/ProjectCard";
import { EmptyStateFolder } from "@/components/landing-page/EmptyStateFolder";



type Visibility = "all" | "public" | "private" ;
type Sort = "newest" | "oldest";


function subscribe(onChange: () => void) {
    window.addEventListener("storage",onChange);
    window.addEventListener("lobby:mine-updated",onChange);


    return () => {
        window.removeEventListener("storage",onChange);
        window.removeEventListener("lobby:mine-updated",onChange);
    };
}


function getSnapshot () {
    try {
        return localStorage.getItem(KEY) ?? "[]";
    } catch {
        return "[]";
    }
}


function parseProjects(raw : string | null) : SavedProject[] {
    try{
        const parsed : unknown = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? (parsed as SavedProject[]) : [];
    } catch {
        return [];
    }
}


export default function Library () {
    const raw = useSyncExternalStore(subscribe, getSnapshot , () => null);
    const [query , setQuery] = useState("");
    const [visibility , setVisibility] = useState<Visibility>("all");
    const [sort , setSort] = useState<Sort>("newest");
    const [page , setPage] = useState(1);
    const [filtersOpen , setFiltersOpen] = useState(false);
    const [missingIds , setMissingIds] = useState<string[]>([]);


    const projects = useMemo(() => parseProjects(raw), [raw]);


    useEffect(() => {
        if(!raw || projects.length === 0) return;

        let cancelled = false;
        const ids = projects.map((p) => p.id).join(",");
        
        fetch(`/api/projects?ids=${encodeURIComponent(ids)}`, {
            cache : "no-store",
        }).then ((res) => {
            if(!res.ok) throw new Error("Couldn't check invitation");
            return res.json() as Promise<{ ids: string[] }>; 
        }).then((data) => {
            if(cancelled) return;

            const alive = new Set(data.ids);
            const missing = projects.filter((project) => !alive.has(project.id)).map((project) => project.id);

            if(missing.length > 0) {
                missing.forEach(removeMine);
                setMissingIds((curr) => [...new Set([ ...curr , ...missing])]);
            }
        }).catch(() => {
            // keep saved crads visible if this check dont work
        });

        return () => {
            cancelled= true
        };
    },[raw, projects]);

    const filtered = projects
        .filter((project) => !missingIds.includes(project.id))
        .filter((project) =>
        project.title.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .filter(
        (project) => visibility === "all" || project.visibility === visibility,
        )
        .sort((a, b) => {
        const difference = Date.parse(a.createdAt) - Date.parse(b.createdAt);
        return sort === "newest" ? -difference : difference;
        });
    
    const pageSize = 8;
    const totalPages = Math.ceil(filtered.length / pageSize);
    const currPage = Math.min(page, Math.max(totalPages, 1));
    const shown = filtered.slice(
        (currPage - 1) * pageSize,
    );
    const loading = raw === null;

    return (
        <section className="space-y-6">
            <label htmlFor="library-search" className="sr-only">
                Search your invitations by title
            </label>

            <div className="flex justify-center"> 
                <InputBox
                    value={query}
                    onChange={(val) => {
                        setQuery(val);
                        setPage(1);
                    }}
                    onFilterClick={() => setFiltersOpen(true)}
                />
            </div>

            {filtersOpen && (
                <div 
                    className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if(e.target === e.currentTarget) setFiltersOpen(false);
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal='true'
                        aria-labelledby="library-filter-title"
                        className="w-full max-w-md rounded-3xl border border-white/20 bg-[#342720] p-6 text-white shadow-2xl "
                    >
                        <h2 id="library-filter-title" className="text-2xl font-semibold">
                            Filter your invitations
                        </h2>

                        <label className="mt-5 block text-sm font-medium text-amber-200/60">
                            Visibility
                            <select
                                value={visibility}
                                onChange={(e) => setVisibility(e.target.value as Visibility)}
                                className="mt-2 w-full rounded-xl border border-white/20 bg-[#49372c] px-4 py-3 text-white"
                            >
                                <option value="all">All invitations</option>
                                <option value="public">Public</option>
                                <option value="private">Password Protected</option>
                            </select>
                        </label>

                        <label className="mt-4 block text-sm font-medium text-[#f5dfbb]">
                            Sort by
                            <select
                                value={sort}
                                onChange={(e) => setSort(e.target.value as Sort)}
                                className="mt-2 w-full rounded-xl border border-white/20 bg-[#49372c] px-4 py-3 text-white"
                            >
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                            </select> 
                        </label>

                        <div className="mt-6 flex justify-between">
                            <button
                                type="button"
                                onClick={() => {
                                    setVisibility("all");
                                    setSort("newest");
                                    setPage(1);
                                }}
                                className="rounded-xl px-4 p-3 texxt-white/75 hover:bg-white/10"
                            >
                                Reset
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setPage(1);
                                    setFiltersOpen(false);
                                }}
                                className="rounded-xl bg-[#f5dfbb] px-5 py-3 font-semibold text-[#30241f]"
                            >
                                Done
                            </button>
                        </div>
                    </section>
                </div>
            )}

            {loading ? (
                <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
                    {Array.from({ length : pageSize } , (_, index) => (
                        <ProjectCardSkeleton key={index} />
                    ))} 
                </div>
            ) : shown.length === 0 ? (
                projects.length === 0 ? (
                    <EmptyStateFolder />
                ) : (
                    <p className="text-center text-sm text-white/75">
                        No invitations match your search or filters
                    </p>
                )
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {shown.map((p) => (
                        <ProjectCard key={p.id} {...p} />
                    ))}
                </div>
            )}

            {!loading && totalPages > 1 && (
                <nav 
                    aria-label="Library pages"
                    className="flex items-center justify-center gap-3 pt-4"
                >
                    <button 
                        type="button"
                        disabled={currPage === 1}
                        onClick={() => setPage((value) => Math.max(1,value-1))}
                        className="rounded-full bg-[#4a3023]/90 px-4 py-2 text-white disabled:opacity-40"
                    >
                        Prev
                    </button>
                    <span className="text-sm text-white">
                        {currPage} / {totalPages}
                    </span>
                    <button
                        type="button"
                        disabled={currPage === totalPages}
                        onClick={() => 
                            setPage((val) => Math.min(totalPages,val+1))
                        }
                        className="rounded-full bg-[#4a3023]/90 px-4 py-2 text-white disabled:opacity-40"
                    >
                        Next
                    </button>
                </nav>
            )}
        </section>
    ); 

}