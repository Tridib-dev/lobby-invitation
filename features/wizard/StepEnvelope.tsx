"use client";

import { buildTheme } from "@/src/envelopes/design";
import { ENVELOPE_THEMES } from "@/src/envelopes/theme";
import type { Design } from "@/src/lib/projectsClient";
import type { Draft } from "./types"; 
import dynamic from "next/dynamic";
import { BODY_PATTERNS , FLAP_PATTERNS , ENVELOPE_COLORS } from "@/src/envelopes/patterns";
import Sheet from "./Sheet";
import { useState } from "react";
import type { EnvelopeTheme } from "@/src/envelopes/theme";
import { FLAP_SHAPES , type flapShapeId } from "@/src/envelopes/flapShapes";
import { Check } from "lucide-react";


const Envelope3D = dynamic(
    () => import("@/components/envelope3d/Envelope3d"), 
    { 
        ssr : false ,
        loading : () => (
            <div
                role="status"
                aria-label="Loading envelope preview"
                className="preview-skeleton relative aspect-[1.5] w-full overflow-hidden rounded-2xl bg-neutral-950"
            >
                <span className="absolute left-[15%] right-[15%] top-[24%] h-[52%] rounded-lg bg-white/5" />
            </div>
        ),
    },
);

function FlapShapePreview({ shape }: { shape: flapShapeId }) {
  const steps = 24;
  const points: string[] = ["0% 0%", "100% 0%"];

  // Trace the right edge from the hinge to the flap tip.
  for (let i = 1; i <= steps; i++) {
    const t = Math.sin(((i / steps) * Math.PI) / 2);
    const halfWidth = FLAP_SHAPES[shape](t);
    points.push(`${50 + halfWidth * 50}% ${t * 100}%`);
  }

  // Trace the left edge back to the hinge.
  for (let i = steps - 1; i >= 1; i--) {
    const t = Math.sin(((i / steps) * Math.PI) / 2);
    const halfWidth = FLAP_SHAPES[shape](t);
    points.push(`${50 - halfWidth * 50}% ${t * 100}%`);
  }

  points.push("0% 0%");

  return (
    <div className="relative mx-auto aspect-[1.35] w-full max-w-36 overflow-hidden rounded-lg bg-[#45121f]">
      {/* Envelope body */}
      <div className="absolute inset-0 bg-[#6b2636]" />

      {/* Flap silhouette uses the same profile function as Envelope3D */}
      <div
        className="absolute inset-x-0 top-0 h-[72%] bg-[#9a5260]"
        style={{ clipPath: `polygon(${points.join(", ")})` }}
      />
    </div>
  );
}

type Tool = "flap" | "bodyPattern" | "flapPattern" | "bodyColor" | "flapColor" ; 

const FLAP_SHAPE_OPTIONS = [
  { id: "Pointed", name: "Pointed" },
  { id: "Arch", name: "Arch" },
  { id: "Scalloped", name: "Scalloped" },
] as const satisfies { id: flapShapeId; name: string }[];

const toolLabels: Record<Tool, string> = {
    flap: "Flap",
    bodyPattern: "Body pattern",
    flapPattern: "Flap pattern",
    bodyColor: "Body color",
    flapColor: "Flap color",
};


function Optionbutton({
    selected,
    name,
    children,
    onClick,
}: {
    selected: boolean;
    name: string;
    children: React.ReactNode;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={name}
            aria-pressed={selected}
            onClick={onClick}
            className={`relative rounded-xl p-3 text-center transition ${
                selected
                    ? "border border-[#f5dfbb] bg-[#f5dfbb]/15 ring-2 ring-inset ring-[#f5dfbb]/70 shadow-md"
                    : "bg-[#3b281f]/85 hover:bg-[#5b4032]/95"
            }`}
        >
            {children}
            <span className="mt-2 block text-center text-sm font-medium text-[#fff3d6]">{name}</span>

            {selected && (
                <span className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#f5dfbb] text-[#30241f] shadow">
                    <Check aria-hidden="true" className="h-4 w-4 text-[#30241f]" />
                </span>
            )}
        </button>
    );
}



function toCssBlendMode(
    blend: GlobalCompositeOperation | undefined,
): React.CSSProperties["mixBlendMode"] {
    const supported: Record<string, React.CSSProperties["mixBlendMode"]> = {
        normal: "normal",
        multiply: "multiply",
        screen: "screen",
        overlay: "overlay",
        darken: "darken",
        lighten: "lighten",
        color: "color",
        "color-dodge": "color-dodge",
        "color-burn": "color-burn",
        "hard-light": "hard-light",
        "soft-light": "soft-light",
        difference: "difference",
        exclusion: "exclusion",
        hue: "hue",
        saturation: "saturation",
        luminosity: "luminosity",
    };

    return blend ? supported[blend] ?? "normal" : "normal";
}



function TemplateThumbnail({ theme }: { theme: EnvelopeTheme }) {
  const flapColor = theme.flapPaper ?? theme.paper;

  const shapeStyle: Record<string, React.CSSProperties> = {
    Pointed: {
      clipPath: "polygon(0 0, 100% 0, 100% 12%, 50% 100%, 0 12%)",
    },
    Arch: {
      clipPath: "polygon(0 0, 100% 0, 100% 45%, 85% 75%, 50% 100%, 15% 75%, 0 45%)",
    },
    Scalloped: {
      clipPath:
        "polygon(0 0, 100% 0, 100% 25%, 90% 42%, 80% 35%, 70% 53%, 60% 45%, 50% 64%, 40% 45%, 30% 53%, 20% 35%, 10% 42%, 0 25%)",
    },
  };

  const bodyImage =
    theme.paperPattern.kind === "image" && theme.paperPattern.src
        ? `url("${theme.paperPattern.src}")`
        : "none";

  const flapPattern = theme.flapPattern;
  const flapImage =
    flapPattern?.kind === "image" && flapPattern.src
        ? `url("${flapPattern.src}")`
        : theme.flapMotif?.src
            ? `url("${theme.flapMotif.src}")`
            : "none";

  return (
    <div
      aria-hidden="true"
      className="relative aspect-[1.45] w-full overflow-hidden rounded-lg"
      style={{ backgroundColor: theme.paper }}
    >
      <div
        className="absolute inset-0"
        style={{
            backgroundImage: bodyImage,
            backgroundRepeat: "repeat",
            backgroundSize: "35% auto",
            opacity: theme.paperPattern.opacity,
            mixBlendMode: toCssBlendMode(theme.paperPattern.blend),
        }}
      />

      <div
        className="absolute inset-x-0 top-0 h-[58%]"
        style={{
            ...shapeStyle[theme.flap],
            backgroundColor: flapColor,
            backgroundImage: flapImage,
            backgroundRepeat: "repeat",
            backgroundSize: theme.flapMotif ? "48% auto" : "35% auto",
            backgroundPosition: "center",
            opacity:
                theme.flapMotif?.opacity ??
                flapPattern?.opacity ??
                1,
            mixBlendMode: toCssBlendMode(
                theme.flapMotif?.blend ?? flapPattern?.blend,
            ),
        }}
      />
    </div>
  );
}


export default function StepEnvelope({
  draft,
  update,
  controlsOnly,
  toolsOnly = false,
  templatesOnly = false,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  controlsOnly?: boolean;
  toolsOnly?: boolean;
  templatesOnly?: boolean;
}) {
    const [ activeTool , setActiveTool ] = useState<Tool | null>(null);
     
    function setDesign(patch : Partial<Design>) {
        update({design : { ...draft.design , ...patch }});
    }

    const theme = buildTheme(draft.design);
    const selectedBody = BODY_PATTERNS.find((item) => item.id === draft.design.bodyPattern,);
    const selectedFlap = FLAP_PATTERNS.find((item) => item.id === draft.design.flapPattern,);


    const Tools : {
        id : Tool,
        name : string;
        preview : React.ReactNode;
    }[] = [
        {
            id : "flap" , 
            name : "Flap",
            preview : <span className="text-xs">{draft.design.flapShape ?? theme.flap}</span>,
        },
        {
            id : "bodyPattern" , 
            name : "Body pattern",
            preview : selectedBody ? (
                <img src={selectedBody.src} alt="" className="h-7 w-7 rounded-lg object-cover"/>
            ) : <span className="text-xs">Default</span>,
        },
        {
            id : "flapPattern" , 
            name : "Flap pattern",
            preview : selectedFlap ? (
                <img 
                    src={selectedFlap.src} 
                    alt="" 
                    className="h-7 w-7 rounded-lg  object-cover"
                />
            ) : <span className="text-xs">Default</span>,
        },
        {
            id : "bodyColor" , 
            name : "Body color",
            preview : <span className="block h-7 w-7 shrink-0 rounded-lg border border-white/20" style={{ backgroundColor: draft.design.bodyColor ?? theme.paper }} />
        },
        {
            id : "flapColor" , 
            name : "Flap color",
            preview : <span className="block h-7 w-7 shrink-0 rounded-lg border border-white/20" style={{ backgroundColor: draft.design.flapColor ?? theme.flapPaper ?? theme.paper }} />
        },
    ];

    function renderChoice() {
        if(activeTool === "flap") {
            return (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {FLAP_SHAPE_OPTIONS.map((shape) => (
                        <Optionbutton 
                            key={shape.id}
                            name={shape.name}
                            selected = {(draft.design.flapShape ?? theme.flap) === shape.id}
                            onClick={() => setDesign({ flapShape : shape.id })}
                        > 
                            <FlapShapePreview shape={shape.id} />
                        </Optionbutton>
                    ))}
                </div>
            );
        }
        if(activeTool === "bodyPattern" || activeTool === "flapPattern") {
            const isBody = activeTool === "bodyPattern";
            const patterns = isBody ? BODY_PATTERNS : FLAP_PATTERNS;
            const selectedId = isBody ? draft.design.bodyPattern : draft.design.flapPattern;

            return (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    <Optionbutton
                        name="Template Default"
                        selected={!selectedId}
                        onClick={() => setDesign(isBody ? { bodyPattern : undefined } : {flapPattern : undefined })}
                    >
                        <span className="flex aspect-square flex-col items-center justify-center rounded-xl bg-[#4a3023]/70 p-2 text-center text-[#fff3d6]">
                            Default
                        </span>
                    </Optionbutton>
                    {patterns.map((pattern) => (
                        <Optionbutton
                            key={pattern.id}
                            name={pattern.name}
                            selected={selectedId === pattern.id}
                            onClick={() => setDesign(isBody ? { bodyPattern : pattern.id } : { flapPattern : pattern.id })}
                        >
                            <img 
                                src={pattern.src} 
                                alt="" 
                                className="aspect-square  w-full rounded-xl  object-cover" 
                            />
                        </Optionbutton>
                    ))}    
                </div>
            );
        }

        const isBody = activeTool === "bodyColor";
        const selectedColor = isBody ? draft.design.bodyColor : draft.design.flapColor;

        return (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                {ENVELOPE_COLORS.map((color) => (
                    <Optionbutton 
                        key={color.id}
                        name={color.name}
                        selected={selectedColor === color.hex}
                        onClick={() => setDesign(isBody ? { bodyColor : color.hex } : { flapColor : color.hex })}
                    >
                        <span className="flex aspect-square flex-col items-center justify-center rounded-xl bg-white/5 p-1 text-center hover:bg-white/10" style={{ backgroundColor : color.hex }} />    
                    </Optionbutton>
                ))}
            </div>
        );
    }

    if (toolsOnly) {
        return (
            <>
            <div className="flex h-full min-h-0 flex-col items-center gap-1 overflow-y-auto lg:gap-2">
                {Tools.map((tool) => (
                <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveTool(tool.id)}
                    aria-label={tool.name}
                    className="flex aspect-square w-12 shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg bg-white/10 px-0.5 text-center hover:bg-white/20 lg:w-20"
                >
                    <span className="[&_img]:h-6 [&_img]:w-6">
                    {tool.preview}
                    </span>
                    <span className="text-[9px] leading-tight lg:text-[10px]">{tool.name}</span>
                </button>
                ))}
            </div>

            <Sheet
                open={activeTool !== null}
                title={activeTool ? toolLabels[activeTool] : "Envelope options"}
                onClose={() => setActiveTool(null)}
            >
                {renderChoice()}
            </Sheet>
            </>
        );
    }

    if (templatesOnly) {
        return (
            <section className="space-y-3">
            <h2 className="font-medium">Choose a template</h2>

            <div className="flex snap-x gap-3 overflow-x-auto pb-2 lg:hidden">
                {ENVELOPE_THEMES.map((template) => (
                <button
                    key={template.id}
                    type="button"
                    aria-pressed={draft.design.theme === template.id}
                    onClick={() =>
                    setDesign({
                        theme: template.id,
                        bodyColor: undefined,
                        bodyPattern: undefined,
                        flapColor: undefined,
                        flapPattern: undefined,
                        flapShape: undefined,
                    })
                    }
                    className={`w-28 shrink-0 snap-start rounded-xl border p-2 text-[#fff3d6] transition ${
                        draft.design.theme === template.id
                            ? "border-[#f5dfbb] bg-[#f5dfbb]/15 ring-2 ring-inset ring-[#f5dfbb]/70 shadow-lg"
                            : "border-[#f5dfbb]/30 bg-[#3b281f]/85 hover:border-[#f5dfbb]/60 hover:bg-[#5b4032]/95"
                    }`}
                >
                    <TemplateThumbnail theme={buildTheme({ v: 1, theme: template.id })} />
                    <span className="mt-2 block truncate text-center text-xs">
                    {template.name}
                    </span>
                </button>
                ))}
            </div>

            <div className="hidden grid-cols-2 gap-3 lg:grid xl:grid-cols-3">
                {ENVELOPE_THEMES.map((template) => (
                <button
                    key={template.id}
                    type="button"
                    aria-pressed={draft.design.theme === template.id}
                    onClick={() =>
                    setDesign({
                        theme: template.id,
                        bodyColor: undefined,
                        bodyPattern: undefined,
                        flapColor: undefined,
                        flapPattern: undefined,
                        flapShape: undefined,
                    })
                    }
                    className={`w-28 shrink-0 snap-start rounded-xl border p-2 text-[#fff3d6] transition ${
                        draft.design.theme === template.id
                            ? "border-[#f5dfbb] bg-[#f5dfbb]/15 ring-2 ring-inset ring-[#f5dfbb]/70 shadow-lg"
                            : "border-[#f5dfbb]/30 bg-[#3b281f]/85 hover:border-[#f5dfbb]/60 hover:bg-[#5b4032]/95"
                    }`}
                >
                    <TemplateThumbnail theme={buildTheme({ v: 1, theme: template.id })} />
                    <span className="mt-2 block truncate text-center text-xs">
                    {template.name}
                    </span>
                </button>
                ))}
            </div>
            </section>
        );
    }

    return (
        <div
            className={`grid gap-5 ${
                controlsOnly
                ? "grid-cols-1"
                : "lg:grid-cols-[minmax(0,1fr)_300px]"
            }`}
        >
            <section className="min-w-0">
                <h1 className="mb-4 text-xl font-semibold">Envelope</h1>

                <div className={controlsOnly ? "flex flex-col gap-4" : "grid grid-cols-[minmax(0,1fr)_76px] gap-3"}>
                    {!controlsOnly && (
                        <div className="min-w-0 overflow-hidden rounded-2xl bg-neutral-950">

                        <Envelope3D
                            key="wizard-envelope-preview"
                            theme={theme}
                            letter ={{
                                guest : "Dear guest",
                                title : " Your Invitation",
                                date : "",
                                location : "",
                                note : "",
                                blank : true, 
                            }}
                            cardTexts={{
                                guest : "Dear guest",
                                title : "Your invitation",
                                date : "",
                                location : "",
                                note : "",
                                host : "",
                            }}
                            fill
                            showClosure={false}
                        />
                    </div>
                    )}
                    

                    <div className={controlsOnly ? "flex gap-2 overflow-x-auto" : "flex flex-col gap-2"}>
                        {Tools.map((tool) => (
                            <button
                                key={tool.id}
                                type="button"
                                onClick={() => setActiveTool(tool.id)}
                                className={`flex aspect-square flex-col items-center justify-center rounded-xl border p-2 text-center text-[#fff3d6] shadow-md backdrop-blur-sm transition ${
                                            activeTool === tool.id
                                                ? "border-[#f5dfbb] bg-[#f5dfbb]/20 ring-2 ring-inset ring-[#f5dfbb]/60"
                                                : "border-[#f5dfbb]/35 bg-[#4a3023]/90 hover:border-[#f5dfbb]/70 hover:bg-[#704b33]/95"
                                            }`
                                }
                                aria-label={tool.name}
                            >
                                {tool.preview}
                                <span className="mt-1 text-[10px] leading-tight">{tool.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-5 lg:hidden">
                    <h2 className="mb-2 font-medium">Template</h2>
                    <div className="flex snap-x gap-3 overflow-x-auto pb-2">
                        {ENVELOPE_THEMES.map((template) => (
                            <button
                                key={template.id}
                                type="button"
                                onClick={() => setDesign({
                                    theme : template.id,
                                    bodyColor : undefined,
                                    bodyPattern : undefined,
                                    flapColor : undefined,
                                    flapPattern : undefined,
                                    flapShape : undefined,
                                })}
                                className={`w-24 shrink-0 snap-start rounded-xl border p-2 ${
                                    draft.design.theme === template.id ? "border-white" : "border-white/20"
                                }`}
                            >
                                <TemplateThumbnail
                                    theme={buildTheme({ v: 1, theme: template.id })}
                                />
                                <span className="block truncate text-xs">{template.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            
            <aside className="hidden self-start lg:sticky lg:top-6 lg:block">
                    <h2 className="mb-3 font-medium">Choose a template</h2>
                    <div className="grid grid-cols-3 gap-2">
                        {ENVELOPE_THEMES.map((template) => (
                            <button
                                key={template.id}
                                type="button"
                                title={template.name}
                                onClick={() => setDesign({
                                    theme: template.id,
                                    bodyColor: undefined,
                                    bodyPattern: undefined,
                                    flapColor: undefined,
                                    flapPattern: undefined,
                                    flapShape: undefined,
                                })}
                                className={`aspect-square rounded-xl border ${
                                    draft.design.theme === template.id ? "border-white" : "border-white/20"
                                }`}
                            >
                                <div className="p-1">
                                    <TemplateThumbnail
                                        theme={buildTheme({ v: 1, theme: template.id })}
                                    />
                                    <span className="mt-2 block truncate text-center text-xs">
                                        {template.name}
                                    </span>
                                </div>
                            </button>
                        ))}
                </div>
            </aside>  
            

            <Sheet
                open={activeTool !== null}
                title={activeTool ? toolLabels[activeTool] : "Envelope options"}
                onClose={() => setActiveTool(null)}
            >
                {renderChoice()}
            </Sheet>
        </div> 
    );
}
