"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { buildTheme } from "@/src/envelopes/design";
import {
  getWaxSealColor,
  TAPE_COLORS,
  WAX_SEALS,
  type WaxShape,
} from "@/src/envelopes/closures";
import type { ClosureDesign } from "@/src/lib/projectsClient";
import type { Draft } from "./types";

const Envelope3D = dynamic(
  () => import("@/components/envelope3d/Envelope3d"),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading envelope preview"
        className="preview-skeleton absolute inset-0 overflow-hidden rounded-2xl bg-neutral-950"
      >
        <span className="absolute left-[15%] right-[15%] top-[24%] h-[52%] rounded-lg bg-white/5" />
      </div>
    ),
  },
);

const SHAPES: WaxShape[] = ["classic", "heart", "butterfly", "lotus"];
type MobileTab = "shape" | "emblem" | "color";

function shapeLabel(shape: WaxShape) {
  return WAX_SEALS[shape].label;
}

export default function StepClosure({
  draft,
  update,
  controlsOnly = false,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  controlsOnly?: boolean;
}) {
  const [mobileTab, setMobileTab] = useState<MobileTab>("shape");

  const closure: ClosureDesign = draft.design.closure ?? {
    kind: "wax",
    shape: "classic",
    color: WAX_SEALS.classic.colors[0].id,
    emblem: WAX_SEALS.classic.emblems[0],
  };

  const shape: WaxShape = closure.kind === "wax" ? closure.shape : "classic";

  function setClosure(next: ClosureDesign) {
    update({
      design: {
        ...draft.design,
        closure: next,
      },
    });
  }

  function chooseShape(nextShape: WaxShape) {
    const nextOptions = WAX_SEALS[nextShape];

    setClosure({
      kind: "wax",
      shape: nextShape,
      color: nextOptions.colors[0].id,
      emblem: nextOptions.emblems[0],
    });
  }

  const waxSeal =
    closure.kind === "wax"
      ? {
          kind: "wax" as const,
          shape: closure.shape,
          color: getWaxSealColor(closure.shape, closure.color),
          emblem: closure.emblem,
        }
      : undefined;

  const tapeColor =
    closure.kind === "tape"
      ? TAPE_COLORS.find((item) => item.id === closure.color)?.hex ??
        TAPE_COLORS[0].hex
      : undefined;

  const theme = buildTheme(draft.design);

  const previewLetter = {
    guest: "Dear Guest",
    title: "Your invitation",
    date: "",
    location: "",
    note: "",
    blank: true,
  };

  const previewCardTexts = {
    guest: "Dear Guest",
    title: "Your invitation",
    date: "",
    location: "",
    note: "",
    host: "",
  };

  function renderShapeChoices() {
    return (
      <div className="grid grid-cols-2 gap-3">
        {SHAPES.map((item) => {
          const selected = closure.kind === "wax" && closure.shape === item;

          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => chooseShape(item)}
              className={`rounded-xl p-3 text-center transition ${
                selected
                  ? "border border-[#f5dfbb] bg-[#f5dfbb]/15 ring-1 ring-[#f5dfbb]/60"
                  : "border border-[#f5dfbb]/20 bg-[#4a3023]/75 hover:border-[#f5dfbb]/45 hover:bg-[#5b4032]/90"
              }`}
            >
              <span className="mx-auto flex aspect-square max-w-28 items-center justify-center rounded-full bg-white/10 text-xs">
                {shapeLabel(item)}
              </span>
              <span className="mt-2 block text-sm">{shapeLabel(item)}</span>
            </button>
          );
        })}
      </div>
    );
  }

  function renderEmblemChoices(forShape: WaxShape) {
    const options = WAX_SEALS[forShape].emblems;
    const selectedEmblem =
      closure.kind === "wax" && closure.shape === forShape
        ? closure.emblem
        : options[0];

    return (
      <div className="grid grid-cols-3 gap-2">
        {options.map((emblem) => (
          <button
            key={`${forShape}-${emblem}`}
            type="button"
            aria-pressed={selectedEmblem === emblem}
            onClick={() => {
              const color =
                closure.kind === "wax" && closure.shape === forShape
                  ? closure.color
                  : WAX_SEALS[forShape].colors[0].id;

              setClosure({
                kind: "wax",
                shape: forShape,
                color,
                emblem,
              });
            }}
            className={`rounded-xl p-3 text-center transition ${
              selectedEmblem === emblem
                ? "border border-[#f5dfbb] bg-[#f5dfbb]/15 ring-1 ring-[#f5dfbb]/60"
                : "border border-[#f5dfbb]/20 bg-[#4a3023]/75 hover:border-[#f5dfbb]/45 hover:bg-[#5b4032]/90"
            }`}
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-lg">
              {emblem}
            </span>
            <span className="mt-2 block text-xs capitalize">{emblem}</span>
          </button>
        ))}
      </div>
    );
  }

  function renderWaxColors(forShape: WaxShape) {
    const colors = WAX_SEALS[forShape].colors;

    return (
      <div className="flex flex-wrap gap-4">
        {colors.map((item) => {
          const selected =
            closure.kind === "wax" &&
            closure.shape === forShape &&
            closure.color === item.id;

          return (
            <button
              key={`${forShape}-${item.id}`}
              type="button"
              aria-label={item.name}
              aria-pressed={selected}
              onClick={() => {
                const emblem =
                  closure.kind === "wax" && closure.shape === forShape
                    ? closure.emblem
                    : WAX_SEALS[forShape].emblems[0];

                setClosure({
                  kind: "wax",
                  shape: forShape,
                  color: item.id,
                  emblem,
                });
              }}
              className="flex w-16 flex-col items-center gap-2 text-center"
            >
              <span
                className={`h-11 w-11 rounded-full ${
                  selected ? "ring-2 ring-white ring-offset-2 ring-offset-neutral-900" : ""
                }`}
                style={{ backgroundColor: item.hex }}
              />
              <span className="text-xs">{item.name}</span>
            </button>
          );
        })}
      </div>
    );
  }

  function renderMobileOptions() {
    if (closure.kind === "tape") {
      return (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {TAPE_COLORS.map((item) => {
            const selected = closure.color === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setClosure({ kind: "tape", color: item.id })}
                className="flex w-16 shrink-0 flex-col items-center gap-2 text-center"
              >
                <span
                  className={`h-11 w-11 rounded-full ${
                    selected ? "ring-2 ring-white ring-offset-2 ring-offset-neutral-900" : ""
                  }`}
                  style={{ backgroundColor: item.hex }}
                />
                <span className="text-xs">{item.name}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (mobileTab === "shape") return renderShapeChoices();
    if (mobileTab === "emblem") return renderEmblemChoices(shape);
    return renderWaxColors(shape);
  }

  return (
    <div className={`grid gap-6 ${controlsOnly ? "grid-cols-1" : "lg:grid-cols-[minmax(0,1.5fr)_340px] lg:items-start"}`}>
        {!controlsOnly && (
          <section className="min-w-0 lg:sticky lg:top-6 lg:self-start">
            <h1 className="mb-4 text-xl font-semibold">Choose your closure</h1>

            <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[minmax(0,1fr)_64px]">
                <div className="relative aspect-[1.15] min-h-80 min-w-0 overflow-hidden rounded-2xl bg-neutral-950 sm:min-h-105 lg:aspect-[1.3] lg:min-h-140">
                    <Envelope3D
                        theme={theme}
                        letter={previewLetter}
                        cardTexts={previewCardTexts}
                        waxSeal={waxSeal}
                        tapeColor={tapeColor}
                        fill
                    />
                </div>
            </div>
          </section>
        )}

  
        <section className="mt-5 rounded-2xl bg-neutral-950/70 p-4 lg:hidden">
            {/* Closure type tabs */}
            <div
                className="mb-4 grid grid-cols-2 rounded-xl bg-white/5 p-1"
                role="tablist"
                aria-label="Closure type"
            >
                <button
                    type="button"
                    role="tab"
                    aria-selected={closure.kind === "wax"}
                    onClick={() =>
                        setClosure(
                        closure.kind === "wax"
                            ? closure
                            : {
                                kind: "wax",
                                shape: "classic",
                                color: WAX_SEALS.classic.colors[0].id,
                                emblem: WAX_SEALS.classic.emblems[0],
                            },
                        )
                    }
                    className={`rounded-lg px-4 py-2.5 text-sm font-medium ${
                        closure.kind === "wax"
                          ? "border-[#f5dfbb] bg-[#f5dfbb] text-[#30241f] shadow-md"
                          : "border-[#f5dfbb]/25 bg-[#4a3023]/90 text-[#fff3d6] hover:bg-[#5b4032]"
                    }`}
                >
                    Wax seal
                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={closure.kind === "tape"}
                    onClick={() =>
                        setClosure(
                        closure.kind === "tape"
                            ? closure
                            : { kind: "tape", color: TAPE_COLORS[0].id },
                        )
                    }
                    className={`rounded-lg px-4 py-2.5 text-sm font-medium ${
                        closure.kind === "tape"
                        ? "bg-white text-neutral-900"
                        : "text-white/70"
                    }`}
                >
                    Tape
                </button>
            </div>

            {closure.kind === "wax" ? (
                <>
                {/* Wax-specific category tabs */}
                <div className="mb-4 flex gap-2 overflow-x-auto">
                    {(["shape", "emblem", "color"] as const).map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        aria-pressed={mobileTab === tab}
                        onClick={() => setMobileTab(tab)}
                        className={`shrink-0 rounded-full px-4 py-2 text-sm capitalize ${
                        mobileTab === tab
                            ? "bg-white text-neutral-900"
                            : "bg-white/10"
                        }`}
                    >
                        {tab}
                    </button>
                    ))}
                </div>
                {renderMobileOptions()}
                </>
            ) : (
                <>
                <h2 className="mb-3 text-sm font-medium">Tape color</h2>
                {renderMobileOptions()}
                </>
            )}
            </section>


      <aside className="hidden lg:sticky lg:top-6 lg:block">
        <div className="flex h-[calc(100svh-14rem)] max-h-180 flex-col overflow-hidden rounded-3xl border border-[#f5dfbb]/20 bg-[#3b281f] text-[#fff3d6] shadow-xl">
          {/* Fixed header: keep the tabs outside the scrolling area */}
          <div className="shrink-0 border-b border-[#f5dfbb]/15 bg-[#3b281f] p-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={closure.kind === "wax"}
                onClick={() =>
                  setClosure({
                    kind: "wax",
                    shape: "classic",
                    color: WAX_SEALS.classic.colors[0].id,
                    emblem: WAX_SEALS.classic.emblems[0],
                  })

                }
                className={`rounded-2xl border p-4 text-center font-semibold transition ${
                  closure.kind === "wax"
                    ? "border-[#f5dfbb] bg-[#f5dfbb] text-[#30241f] shadow-md"
                    : "border-[#f5dfbb]/25 bg-[#4a3023]/90 text-[#fff3d6] hover:bg-[#5b4032]"
                }`}
              >
                Wax seal
              </button>

              <button
                type="button"
                aria-pressed={closure.kind === "tape"}
                onClick={() =>
                  setClosure({ kind: "tape", color: TAPE_COLORS[0].id })
                }
                className={`rounded-2xl border p-4 text-center font-semibold transition ${
                  closure.kind === "tape"
                    ? "border-[#f5dfbb] bg-[#f5dfbb] text-[#30241f] shadow-md"
                    : "border-[#f5dfbb]/25 bg-[#4a3023]/90 text-[#fff3d6] hover:bg-[#5b4032]"
                }`}

              >
                Tape
              </button>
            </div>
          </div>

          {/* Only this area scrolls */}
          <div className="sheet-scroll-area min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-5 pt-4">
            {closure.kind === "wax" ? (
              <>
                {SHAPES.map((item) => (
                  <section key={item} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-medium">{shapeLabel(item)}</h2>
                      <button
                        type="button"
                        aria-pressed={closure.shape === item}
                        onClick={() => chooseShape(item)}
                        className={`rounded-full px-3 py-1 text-xs ${
                          closure.shape === item
                            ? "bg-[#f5dfbb] text-[#30241f]"
                            : "bg-[#4a3023]/90 text-[#fff3d6]"
                        }`}
                      >

                        Select shape
                      </button>
                    </div>

                    {renderEmblemChoices(item)}
                    {closure.shape === item && renderWaxColors(item)}
                  </section>
                ))}
              </>
            ) : (
              <section className="space-y-3">
                <h2 className="font-medium">Tape color</h2>
                <div className="flex flex-wrap gap-4">
                  {TAPE_COLORS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={closure.color === item.id}
                      onClick={() => setClosure({ kind: "tape", color: item.id })}
                      className="flex w-16 flex-col items-center gap-2 text-center"
                    >

                      <span
                        className={`h-11 w-11 rounded-full ${
                          closure.color === item.id
                            ? "ring-2 ring-[#f5dfbb] ring-offset-2 ring-offset-[#3b281f]"
                            : ""
                        }`}
                        style={{ backgroundColor: item.hex }}
                      />
                      <span className="text-xs">{item.name}</span>
                    </button>
                  ))}
                </div>

                
              </section>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
