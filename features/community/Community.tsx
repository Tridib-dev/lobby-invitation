"use client";

import { useEffect , useRef, useState } from "react";
import ProjectCard, { ProjectCardSkeleton } from "./ProjectCard";
import InputBox from "@/components/InputBox";
import { ChevronLeft, ChevronRight } from "lucide-react";


type Item = { 
    id : string;
    title : string;
    visibility : "public" | "private" ;
    manageAccess: "public" | "password";
    createdAt : string;
};

type VisibilityFilter = "all" | "public" | "private";
type SortOrder = "newest" | "oldest";



function getPageNumbers( current : number , total : number) : (number | "...")[] {
    if(total <= 5) {
        return Array.from({ length : total } , (_,index) => index + 1);
    }

    const Pages = [...new Set([1, current - 1, current, current + 1, total])]
        .filter((page) => page >= 1 && page <= total)
        .sort((a, b) => a - b);

    const result : (number | "...")[] = [];

    Pages.forEach((p,i) => {
        if(i > 0 && p - Pages[i-1] > 1) {
            result.push("...");
        }   
        result.push(p);
    });

    return result;
}


export default function Community(){
    const [q , setQ ] = useState("");
    const [ debounced , setDebounced ] = useState("");
    const [ result , setResult ] = useState<
        | { key: string; status: "success"; items: Item[]; total: number }
        | { key: string; status: "error" }
        | null
    >(null);
    const [visibilityFilter , setVisibilityFilter] = useState<VisibilityFilter>("all");
    const [sortOrder , setSortOrder] = useState<SortOrder>("newest");
    const [ filtersOpen , setFiltersOpen] = useState(false);
    const [draftVisibility , setDraftVisibility ] = useState<VisibilityFilter>("all");
    const [draftSort , setDraftSort] = useState<SortOrder>("newest");
    const searchBarRef = useRef<HTMLDivElement>(null);
    const [searchStuck , setSearchStuck] = useState(false);
    const pageSize = 8;
    const [currentPage , setCurrentPage] = useState(1);
    const query = new URLSearchParams({
        q: debounced,
        visibility: visibilityFilter,
        sort: sortOrder,
        page: String(currentPage),
    }).toString();
    const currentResult = result?.key === query ? result : null;
    const loading = currentResult === null;
    const error = currentResult?.status === "error";
    const items = currentResult?.status === "success" ? currentResult.items : [];
    const totalPages = Math.ceil(
        (currentResult?.status === "success" ? currentResult.total : 0) / pageSize,
    );

    function openFilters() {
        setDraftVisibility(visibilityFilter);
        setDraftSort(sortOrder);
        setFiltersOpen(true);
    }

    useEffect(() => {
        const updateSearchState = () => {
            setSearchStuck(
                (searchBarRef.current?.getBoundingClientRect().top ?? 1) <= 0,
            );
        };
        const frame = window.requestAnimationFrame(updateSearchState);
        window.addEventListener("scroll",updateSearchState , {passive : true});

        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("scroll" , updateSearchState);
        };
    }, []);

    useEffect(() => {
        const t = setTimeout(() => {
            setDebounced(q.trim());
            setCurrentPage(1);
        }, 300);
        return () => clearTimeout(t);
    },[q]);

    useEffect(() => {
        let cancelled = false;
        fetch(`/api/projects?${query}`,{ cache : "no-store" })
            .then((r) => {
                if(!r.ok) throw new Error();
                return r.json();
            })
            .then((d) => {
                if (cancelled) return;
                setResult({ key: query, status: "success", items: d.items, total: d.total });
            })
            .catch(() => {
                if(!cancelled) setResult({ key: query, status: "error" });
            });
        return () => {
            cancelled = true;
        };
    },[query]);

    return (
        <section className="space-y-6 pb-24">
            <label htmlFor="community-search" className="sr-only">Search invitations by title</label>
            <div
                ref={searchBarRef}
                className={`sticky top-0 z-40 mx-[-4.35vw] flex justify-center border-b px-[4.35vw] py-3 transition-colors duration-300 sm:static sm:mx-0 sm:border-b-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none sm:backdrop-blur-none ${
                    searchStuck
                        ? "border-[#f5dfbb]/15 bg-[#704b33]/40 shadow-md backdrop-blur-md"
                        : "border-transparent bg-transparent shadow-none backdrop-blur-none"
                }`}
            >
                <InputBox value={q} onChange={setQ} onFilterClick={openFilters} />

                    {filtersOpen && (
                        <div 
                            className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
                            onMouseDown={(event) => {
                                if(event.target === event.currentTarget ) setFiltersOpen(false);
                            }}
                        >
                            <section
                                role="dialog"
                                aria-modal="true"
                                area-labelledby="filter-title"
                                className="w-full max-w-md rounded-3xl border border-white/20 bg-[#342720] p-6 text-white shadow-2xl"
                            >
                                <h2 id="filter-title" className="text-2xl font-semibold">Filter invitations</h2>
                                <label className="mt-5 block text-sm font-medium text-[#f5dfbb]">
                                    Visibility
                                    <select
                                        value={draftVisibility}
                                        onChange={(event) =>
                                            setDraftVisibility(event.target.value as VisibilityFilter)
                                        }
                                        className="mt-2 w-full rounded-xl border border-white/20 bg-[#49372c] px-4 py-3 text-white"
                                        >
                                            <option value="all">All invitations</option>
                                            <option value="public">Public</option>
                                            <option value="private">Password protected</option>
                                    </select> 
                                </label>

                                <label className="mt-4 block text-sm font-medium text-[#f5dfbb]">
                                    Sort by
                                    <select
                                        value={draftSort}
                                        onChange={(event) =>
                                            setDraftSort(event.target.value as SortOrder)
                                        }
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
                                            setCurrentPage(1);
                                            setVisibilityFilter("all");
                                            setSortOrder("newest");
                                            setFiltersOpen(false);
                                        }}    
                                        className="rounded-xl px-4 py-3 text-white/75 hover:bg-wgite/10"
                                    >
                                        Reset
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            setCurrentPage(1);
                                            setVisibilityFilter(draftVisibility);
                                            setSortOrder(draftSort);
                                            setFiltersOpen(false);
                                        }}    
                                        className="rounded-xl px-5 py-3 bg-[#f5dfbb]  font-semibold text-[#30241f]"
                                    >
                                        Apply filters
                                    </button>
                                </div>
                            </section>
                        </div>
                    )}
            </div>
            
            {error && (
                <p className="text-sm text-red-300">
                    Couldn&apos;t load projects. Please refresh.
                </p>
            )}

            {!error && loading && (
                <>
                    <p role="status" className="sr-only">
                        Loading invitations
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
                        {Array.from({ length: pageSize }, (_, index) => (
                            <ProjectCardSkeleton key={index} />
                        ))}
                    </div>
                </>
            )}

            {!error && !loading && items.length === 0 && (
                <p className="text-sm text-white/75">
                    No invitations match these filters.
                </p>
            )}

            {!error && !loading && items.length > 0 && (
                <div className="grid gap-y-2 gap-x-4 sm:grid-cols-2">
                    {items.map((item) => (
                        <ProjectCard key={item.id} {...item} href={`/edit/${item.id}`} />
                    ))}
                </div>
            )}

            {!loading && totalPages > 1 && (
                <nav
                    aria-label="Invitation pages"
                    className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center justify-center 
                        gap-1.5 rounded-full border border-[#f5dfbb]/25 bg-[#4a3023]/95 p-2 shadow-2xl"
                >
                    <button
                        type="button"
                        onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                        disabled={currentPage === 1}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-sm text-[#fff3d6] transition hover:bg-[#f5dfbb]/10 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronLeft size={25} />
                        <span className="hidden sm:inline">Previous</span>
                    </button>

                    {getPageNumbers(currentPage, totalPages).map((page, index) =>
                        page === "..." ? (
                            <span key={`ellipsis-${index}`} className="px-2 text-[#f5dfbb]/60">
                                ...
                            </span>
                        ) : (
                            <button
                                key={page}
                                type="button"
                                aria-current={currentPage === page ? "page" : undefined}
                                onClick={() => setCurrentPage(page)}
                                className={`min-w-10 rounded-full border px-3 py-2 text-sm transition ${
                                    currentPage === page
                                        ? "border-[#f5dfbb] bg-[#f5dfbb] font-semibold text-[#30241f]"
                                        : "border-transparent bg-transparent text-[#fff3d6] hover:bg-white/10"
                                }`}
                            >
                                {page}
                            </button>
                        ),
                    )}

                    <button
                        type="button"
                        onClick={() =>
                            setCurrentPage((page) => Math.min(totalPages, page + 1))
                        }
                        disabled={currentPage === totalPages}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-sm text-[#fff3d6] transition hover:bg-[#f5dfbb]/10 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <span className="hidden sm:inline">Next</span> 
                        <ChevronRight size={25} />
                    </button>
                </nav>
            )}
        </section>
    );
}
