"use client";

import { Check } from "lucide-react";
import { useEffect, type ReactNode } from "react";



export default  function Sheet({
    open , title , onClose , children,
} : {
    open : boolean;
    title : string;
    onClose : () => void;
    children : ReactNode;
}) {
    useEffect(() => {
        if(!open) return;

        const onKey =(e : KeyboardEvent) => {
            if(e.key === "Escape") onClose();
        }
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown",onKey); 
        return ()=> {
            window.removeEventListener("keydown",onKey);
            document.body.style.overflow = prev;
        };
    } , [open , onClose]);

    if(!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center" onClick={onClose} >
            <div 
                role="dialog" 
                aria-modal="true" 
                aria-label={title} 
                onClick={(e) => e.stopPropagation()} 
                className="sheet-scroll-area max-h-[85vh] w-full max-w-md overflow-y-auto overflow-x-hidden rounded-t-3xl border border-white/10 bg-neutral-900 md:rounded-3xl"
            >
                <div className="sticky top-0 z-20 -mx-5 -mt-5 mb-4 flex items-center justify-between rounded-t-3xl border-b border-white/10 bg-neutral-900/95 px-5 py-4 backdrop-blur">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <button 
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95"    
                    >
                        Done
                        <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}