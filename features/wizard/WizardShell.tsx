"use client";


import { type ReactNode , useState } from "react";
import { ChevronLeft, ChevronRight , LogOut} from "lucide-react";

export type StepDef = { id : string ; label : string};

export function Field({ label , hint, children } : { label : string ; hint?: string ; children : ReactNode }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-base font-semibold text-[#fff3d6]">{label}</span>
            {children}
            {hint && <span className="block text-sm text-[f5dfbb]/80">{hint}</span>}
        </label>
    );
}

export const inputclass =
    "w-full rounded-xl border border-[#f5dfbb]/30 bg-[#3b281f]/85 px-4 py-3.5 text-base text-[#fff8eb] shadow-sm outline-none transition placeholder:text-[#f5dfbb]/60 focus:border-[#f5dfbb]/70 focus:ring-2 focus:ring-[#f5dfbb]/25";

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
        <main className="relative isolate min-h-svh overflow-x-clip bg-[#d98b5b] p-4 pb-24 text-white">
            <button
                type="button"
                onClick={() => setConfirmExit(true)}
                className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-xl border border-[#f5dfbb]/35 bg-[#3b281f]/75 px-3 py-2 text-sm font-medium text-[#fff3d6] shadow-sm backdrop-blur-sm transition hover:border-[#f5dfbb]/60 hover:bg-[#653c2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5dfbb] sm:left-6 sm:top-6"
            >
                <LogOut aria-hidden="true" className="h-4 w-4 rotate-180" />
                Exit
            </button>
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
                <div 
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage : "url('/art/parallax/sky-2.jpg')" }}
                />
                <div className="absolute inset-0 bg-linear-to-b from-[#30241f]/35 via-[#8e4937]/35 to-[#d98b5b]/75" />
                <img 
                    src="/art/parallax/potential-bg-trees-bg.png" 
                    alt=""
                    className="absolute bottom-0 left-1/2 h-[58svh] w-auto max-w-none 
                        -translate-x-1/2 object-contain object-bottom opacity-80 
                        sm:left-0 sm:h-auto sm:w-full sm:max-w-full sm:translate-x-0" 
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#251d19]/65 to-transparent" />
            </div>
            <div className={`mx-auto w-full ${wide ? "max-w-6xl" : "max-w-md"}`}>
                <header className="mx-auto max-w-md space-y-3 py-6">
                    <div className="flex justify-center">
                        <p className="text-center text-sm text-white/70">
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

                <section className={wide ? "" : "space-y-6 rounded-3xl border border-[#f5dfbb]/20 bg-[#3b281f]/85 p-5 shadow-xl backdrop-blur-sm sm:p-7"}>{children}</section>

                {/* {hint && <p className="text-sm text-amber-300">{hint}</p>} */}

                <footer className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2">
                    <div className="mx-auto space-y-3">
                        {hint && <p className="text-sm text-amber-300">{hint}</p>}
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onBack}
                                disabled={index === 0}
                                className="flex min-h-14 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#f5dfbb]/30 bg-[#653c2a] px-4 py-3 text-base font-semibold text-[#fff3d6] transition hover:border-[#f5dfbb]/55 hover:bg-[#8e4937] disabled:cursor-not-allowed disabled:bg-[#4a352b] disabled:text-white/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5dfbb] sm:text-lg"
                            >
                                <ChevronLeft className="h-8 w-8 shrink-0" />
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={onNext}
                                disabled={nextDisabled}
                                className="flex min-h-14 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#f5dfbb] bg-[#f0d7a7] px-4 py-3 text-base font-semibold text-[#30241f] transition hover:bg-[#ffe5b2] disabled:cursor-not-allowed disabled:bg-[#c9b891] disabled:text-[#5a4a38]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fff3d6] sm:text-lg"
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
                        className="w-full max-w-sm rounded-2xl border border-white/10 bg-amber-900/90 p-5 shadow-2xl"
                    >
                    <h2 id="exit-wizard-title" className="text-lg font-semibold">
                        Leave invitation setup :-(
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
                            className="rounded-xl bg-white px-4 py-3 font-medium text-neutral-900 hover:bg-red-600/85 hover:text-white"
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
