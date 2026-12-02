"use client";


import { type ReactNode , useState } from "react";
import { ChevronLeft, ChevronRight , LogOut} from "lucide-react";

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
    onExit,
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
    onExit : () => void;
    children : ReactNode
}) {
    const [confirmExit , setConfirmExit] = useState(false);
    return(
        <main className="min-h-screen bg-neutral-900 p-4 pb-24 text-white">
            <div className={`mx-auto w-full ${wide ? "max-w-6xl" : "max-w-md"}`}>
                <header className="mx-auto max-w-md py-6 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => setConfirmExit(true)}
                            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm text-white/80 transition hover:bg-white/15 hover:text-white"
                        >
                            <LogOut aria-hidden="true" className="h-4 w-4 rotate-180" />
                            Exit
                        </button>
                        
                        <p className="text-sm text-white/60">
                            Step {index + 1} of {steps.length} · {steps[index].label}
                        </p>
                    </div>
                    <div className="flex gap-1.5 space-y-3">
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
            {confirmExit && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() => setConfirmExit(false)}
                >
                    <section
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="exit-wizard-title"
                        aria-describedby="exit-wizard-description"
                        onClick={(event) => event.stopPropagation()}
                        className="w-full max-w-sm rounded-2xl border border-white/10 bg-neutral-900 p-5 shadow-2xl"
                    >
                    <h2 id="exit-wizard-title" className="text-lg font-semibold">
                        Leave invitation setup!
                    </h2>
                    <p id="exit-wizard-description" className="mt-2 text-sm text-white/65">
                        Are you sure you want to exit the wizard ?
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => setConfirmExit(false)}
                            className="rounded-xl bg-white/10 px-4 py-3 font-medium hover:bg-white/15"
                        >
                            Keep creating
                        </button>
                        <button
                            type="button"
                            onClick={onExit}
                            className="rounded-xl bg-white px-4 py-3 font-medium text-neutral-900 hover:bg-red-600/85 hover:text-white text-black"
                        >
                            Exit wizard
                        </button>
                    </div>
                    </section>
                </div>
                )}
        </main>
    );
}