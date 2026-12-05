"use client";

import { useEffect , useState } from "react";

type Entry = { 
    id : string;
    name : string; 
    genre : string; 
    aspect : number; 
    bg : string | null;
};

export default function CardPicker({
    value,
    onChange,
} : {
    value?: string;
    onChange : (id : string | undefined) => void;
}) {
    const [ items , setItems ] = useState<Entry[] | null>(null);
    
    useEffect(() => {
        let cancelled = false;
        fetch("/cards/index.json", { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : { items: [] }))
            .then((d: { items?: Entry[] }) => {
                if (!cancelled) setItems(d.items ?? []);
            })
            .catch(() => {
                if (!cancelled) setItems([]);
            });
        return () => {
            cancelled = true;
        };
    },[]);

    if(!items) return <p className="tet-sm text-white/50"> Loading Cards...</p>;
    if(items.length === 0) return <p className="text-sm text-white/50"> No card templates yet.</p>
    
    const ring = (selected: boolean) =>
        selected
            ? "border border-[#f5dfbb] bg-[#f5dfbb]/15 ring-2 ring-inset ring-[#f5dfbb]/70 shadow-lg"
            : "border border-[#f5dfbb]/25 bg-[#3b281f]/85 hover:border-[#f5dfbb]/60 hover:bg-[#5b4032]/95";
    return (
        <div className="space-y-2">
            <h2 className="text-sm font-medium text-white">Choose a card</h2>

            <div className="flex snap-x gap-3 overflow-x-auto   overscroll-x-contain pb-2 lg:grid lg:grid-cols-2 lg:overflow-visible">
                <button
                    type="button"

                    aria-pressed={!value}
                    onClick={() => onChange(undefined)}
                    className={`w-24 shrink-0 snap-start rounded-xl p-2 text-center transition sm:w-28 lg:w-full ${ring(!value)}`}
                >


                    <span className="flex  aspect-square   items-center justify-center rounded-lg bg-white/10">
                        <span className="flex h-12 w-10  flex-col items-center justify-center rounded border-2 border-white/70 text-lg leading-none">
                            ▤
                        </span>

                    </span>
                        <span className="mt-2 block text-center text-xs   text-white">
                            Plain letter
                        </span>
                </button>

                {items.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        aria-pressed={value === item.id}
                        onClick={() => onChange(item.id)}
                        className={`w-24 shrink-0 snap-start  rounded-xl p-2 text-center   transition sm:w-28 lg:w-full ${ring(value === item.id)}`}
                    >
                    {item.bg ? (
                        <img 
                            src={item.bg} 
                            alt="" 
                            draggable={false}   
                            className="aspect-square w-full rounded-lg object-cover" 
                        />
                    ) : (
                        <span className="block aspect-square w-full  rounded-lg bg-white/10" />
                    )}
                    <span className="mt-2 block  truncate text-center text-xs text-white">
                        {item.name}
                    </span>
                    </button>
                ))}
            </div>

            
        </div>
    );
}

// dont evewn think to chnage the nesting or you may waste the precious 1-2 hrs time to fdebug bro .... frndlyy suggestion