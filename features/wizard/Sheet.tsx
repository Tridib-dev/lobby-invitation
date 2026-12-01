"use client";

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
                className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-neutral-900 p-5 md:rounded-3xl"
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <button 
                        type="button"
                        onClick={onClose}
                        className="rounded-full bg-white/10 px-3 py-1 text-sm"    
                    >
                        Done
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}