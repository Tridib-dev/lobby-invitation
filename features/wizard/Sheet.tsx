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
        <div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-[#201510]/70 p-2 backdrop-blur-md sm:p-4 md:items-center"
            onClick={onClose}
        >
            <div 
                role="dialog" 
                aria-modal="true" 
                aria-label={title} 
                onClick={(e) => e.stopPropagation()} 
                className="sheet-scroll-area max-h-[88dvh] w-full max-w-none overflow-y-auto overflow-x-hidden rounded-t-3xl border border-[#f5dfbb]/25 bg-[#3b281f]/85 shadow-2xl md:max-h-[85dvh] md:max-w-4xl md:rounded-3xl"
            >
                <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#f5dfbb]/20 bg-[#3b281f]/85 px-4 py-4 sm:px-5 md:rounded-t-3xl">
                    <h3 className="text-lg font-semibold text-[#fff3d6]">{title}</h3>
                    <button 
                        type="button"
                        onClick={onClose}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#f5dfbb] bg-[#f5dfbb] px-4 py-2.5 text-sm font-semibold text-[#30241f] transition hover:bg-[#ffe5b2] active:scale-95"
                    >
                        Done
                        <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="p-4 sm:p-5">
                    {children}
                </div>
            </div>
        </div>
    );
}
