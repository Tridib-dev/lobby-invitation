import Link from "next/link";
import { ExternalLink } from "lucide-react";


export default function ProjectCard({
    id,
    title,
    visibility,
    manageAccess,
    href = `/edit/${id}`,
} : {
    id : string;
    title : string;
    visibility : "public" | "private";
    manageAccess?: "public" | "password";
    href?: string;
}) {
    return (
        <Link 
            href={href}
            className="group block min-h-0 rounded-2xl border border-white/15 bg-[#3c2b25]/45 p-5 shadow-sm backdrop-blur-sm 
                transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f5dfbb]/40 hover:bg-[#5b4032]/60 hover:shadow-lg 
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5dfbb]"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="truncate font-serif text-xl font-semibold text-[#fff8eb]">{title}</p>
                </div>
                <span aria-hidden="true" className="mt-1 text-lg text-[#f5dfbb]/60 transition-transform group-hover:translate-x-1">
                    <ExternalLink size={24} />
                </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md border border-[#f5dfbb]/15 bg-[#f5dfbb]/10 px-2.5 py-1 text-[#f5dfbb]">
                    Viewing : {visibility === "private" ? "Password" : "Public"}
                </span>
                {manageAccess && (
                    <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-white/70">
                        Manage : {manageAccess === "password" ? "Password" : "Open"}    
                    </span>
                )}
            </div>
        </Link>
    );
}


export function ProjectCardSkeleton() {
    return (
        <div 
            aria-hidden="true"
            className="preview-skeleton relative min-h-32 overflow-hidden rounded-2xl border border-white/10 bg-[#3c2b25]/40 p-5"
        >
            <div className="h-3 w-36 rounded-lg bg-white/15" />
            <div className="mt-3 h-6 w-2/3 rounded-md bg-white/20" />
            <div className="mt-5 h-6 w-28 rounded-lg bg-white/10" />
        </div>
    )
}