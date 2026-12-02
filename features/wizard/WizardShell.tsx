"use client";


import { type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type StepDef = { id : string ; label : string};

export function Field({ label , hint, children } : { label : string ; hint?: string ; children : ReactNode }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-sm font-medium text-white">{label}</span>
            {children}
            {hint && <span className="block text-xs text-white/50">{hint}</span>}
        </label>
    );
}

export  const inputclass = "w-full rounded-lg bg-white/10 px-3 py-2 text-white outline-none placeholder:text-white/30 focus:ring-2 focus:ring-white/40";


export default function WizardShell({
    steps,
    index,
    onBack,
    onNext,
    nextLabel = "Next",
    nextDisabled,
    hint,
    wide,
    children,
} : {
    steps : StepDef[];
    index : number;
    onBack : () => void;
    onNext : () => void;
    nextLabel? : string;
    nextDisabled? : boolean;
    hint? : string | null;
    wide?:boolean;
    children : ReactNode
}) {
    return(
        <main className="min-h-screen bg-neutral-900 p-4 pb-24 text-white">
            <div className={`mx-auto w-full ${wide ? "max-w-6xl" : "max-w-md"}`}>
                <header className="mx-auto max-w-md py-6 space-y-3">
                    <p className="text-sm text-white/60">
                        Step {index + 1} of {steps.length} · {steps[index].label}
                    </p>
                    <div className="flex gap-1.5">
                        {steps.map((s,i) => (
                            <div
                                key={s.id}
                                className = {`h-1.5 flex-1 rounded-full ${i <= index ? "bg-white" : "bg-white/15"}`}
                            />
                        ))}
                    </div>
                </header>

                <section className={wide ? "" : "space-y-5"}>{children}</section>

                {/* {hint && <p className="text-sm text-amber-300">{hint}</p>} */}

                <footer className="fixed bottom-1 left-1/2 z-50 w-[calc(100%-2rem)] max-w-6xl -translate-x-1/2 rounded-2xl bg-neutral-900/95 px-4 py-3 shadow-lg backdrop-blur">
                    <div className={`mx-auto space-y-2 ${wide ? "max-w-xl" : "max-w-md"}`}>
                        {hint && <p className="text-sm text-amber-300">{hint}</p>}
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onBack}
                                disabled={index === 0}
                                className="flex items-center justify-center gap-1.5 flex-1 rounded-lg bg-white/10 py-2.5 font-medium disabled:opacity-30  hover:bg-red-700 hover:text-white"
                            >
                                <ChevronLeft className="h-8 w-8 shrink-0" />
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={onNext}
                                disabled={nextDisabled}
                                className="flex items-center justify-center gap-1.5 flex-1 rounded-lg bg-white py-2.5 font-medium text-black disabled:opacity-40  hover:bg-blue-700 hover:text-white"
                            >
                                {nextLabel}
                                <ChevronRight className="h-8 w-8 shrink-0" />
                            </button>
                        </div>
                    </div>
                </footer>
            </div>
        </main>
    );
}