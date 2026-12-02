"use client";

import { useEffect, useState } from "react";
import StepEvent from "@/features/wizard/StepEvent";
import StepHost from "@/features/wizard/StepHost";
import StepAccess from "@/features/wizard/StepAccess";
import DesignWorkspace from "@/features/design/DesignWorkspace";
import DesignPreview from "@/features/design/DesignPreview";
import { EMPTY_DRAFT, managePassword, validateStep, type Draft } from "@/features/wizard/types";
import { removeMine } from "@/src/lib/myProjects";
import type { Design } from "@/src/lib/projectsClient";
import PasswordField from "@/components/PasswordField";
import StepEnvelope from "../wizard/StepEnvelope";
import StepClosure from "../wizard/StepClosure";
import StepMusic from "../wizard/StepMusic";
import StepCard from "../wizard/StepCard";
import {
  AlertTriangle,
  CalendarDays,
  Copy,
  Eye,
  FileText,
  Mail,
  Music2,
  Settings2,
  Share2,
  ShieldCheck,
  Stamp,
  X,
} from "lucide-react";


type Details = {
  id: string;
  title: string;
  location: string;
  hostName: string;
  message: string;
  startsAt: string;
  design: Design;
  visibility: "public" | "private";
  manageAccess: "public" | "password";
};

type Phase = "loading" | "notfound" | "error" | "locked" | "open" | "deleted";

const pad = (n: number) => String(n).padStart(2, "0");

function toLocalInput(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toDraft(p: Details): Draft {
  return {
    ...EMPTY_DRAFT,
    title: p.title,
    startsAtLocal: toLocalInput(p.startsAt),
    location: p.location ?? "",
    hostName: p.hostName ?? "",
    message: p.message ?? "",
    visibility: p.visibility,
    manageAccess: p.manageAccess,
    samePassword: true,
    design: p.design,
  };
}

function manageHeaders(pw: string): Record<string, string> {
  return pw ? { "x-password": pw } : {};
}


type ControlTab = "details" | "envelope" | "closure" | "card" | "music" | "privacy" | "settings" ;

const CONTROL_TABS = [
  { id: "details", label: "Details", Icon: CalendarDays },
  { id: "envelope", label: "Envelope", Icon: Mail },
  { id: "closure", label: "Closure", Icon: Stamp },
  { id: "card", label: "Invitation card", Icon: FileText },
  { id: "music", label: "Song", Icon: Music2 },
  { id: "privacy", label: "Privacy", Icon: ShieldCheck },
  { id: "settings", label: "Project settings", Icon: Settings2 },
] as const;


export default function ControlCenter({ id }: { id: string }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [pw, setPw] = useState("");
  const [gatePw, setGatePw] = useState("");
  const [gateErr, setGateErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");
  const [copied, setCopied] = useState<"guest" | "control" | null>(null);
  const [activeTab, setActiveTab] = useState<ControlTab>("details");
  const [savedDraft, setSavedDraft] = useState<Draft | null>(null);

  const comparableDraft = (value: Draft) => ({
    ...value,
    password: "",
    managePassword: "",
  });

  const isDirty =
    savedDraft !== null && (
      JSON.stringify(comparableDraft(draft)) !== JSON.stringify(comparableDraft(savedDraft)) ||
      Boolean(draft.password) ||
      Boolean(draft.managePassword)
    );

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));


  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/projects/${encodeURIComponent(id)}/manage`, { cache: "no-store" });
        if (cancelled) return;
        if (res.status === 404) {
          setPhase("notfound");
          return;
        }
        const data = await res.json();
        if (data.locked) {
          setPhase("locked");
        } else {
          const nextDraft = toDraft(data);
          setDraft(nextDraft);
          setSavedDraft(nextDraft);
          setPhase("open");
        }
      } catch {
        if (!cancelled) setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    if (!gatePw || busy) return;
    setBusy(true);
    setGateErr("");
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(id)}/manage`, {
        headers: { "x-password": gatePw },
        cache: "no-store",
      });
      if (res.status === 401) {
        setGateErr("That password isn’t right.");
      } else if (!res.ok) {
        setGateErr("Something went wrong. Please try again.");
      } else {
        const data = await res.json();
        const nextDraft = toDraft(data);
        setDraft(nextDraft);
        setSavedDraft(nextDraft);
        setPw(gatePw);
        setPw(gatePw);
        setGatePw("");
        setPhase("open");
      }
    } catch {
      setGateErr("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...manageHeaders(pw) },
        body: JSON.stringify({
          title: draft.title.trim(),
          startsAt: new Date(draft.startsAtLocal).toISOString(),
          location: draft.location.trim(),
          hostName: draft.hostName.trim(),
          message: draft.message.trim(),
          design: draft.design,
          visibility: draft.visibility,
          password: draft.password || undefined,
          manageAccess: draft.manageAccess,
          managePassword: managePassword(draft) || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save");
      if (draft.manageAccess === "public") {
        setPw("");
      } else {
        const next = managePassword(draft);
        if (next) setPw(next);
      }
      const saved = { ...draft, password: "", managePassword: "" };
      setDraft(saved);
      setSavedDraft(saved);
      setMsg({ ok: true, text: "Saved." });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Could not save" });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: manageHeaders(pw),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not delete");
      removeMine(id);
      setPhase("deleted");
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Could not delete" });
    } finally {
      setBusy(false);
    }
  }

  async function copy(path: string, which: "guest" | "control") {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(which);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  }

  const shell = (children: React.ReactNode) => (
    <main className="min-h-screen bg-neutral-900 p-4 text-white">
      <div className="mx-auto w-full max-w-md space-y-6 py-8">{children}</div>
    </main>
  );

  if (phase === "loading") return shell(<p className="text-white/60">Loading…</p>);
  if (phase === "notfound") return shell(<p>This invitation doesn&apos;t exist or was deleted.</p>);
  if (phase === "error") return shell(<p>Couldn&apos;t load this project. Please refreeshh.</p>);
  if (phase === "deleted") {
    return shell(
      <>
        <p>This invitation was deleted.</p>
        <a href="/create" className="block rounded-lg bg-white py-2.5 text-center font-medium text-black">
          Create a new one
        </a>
      </>,
    );
  }

  if (phase === "locked") {
    return shell(
      <form onSubmit={unlock} className="space-y-4 rounded-2xl bg-white/5 p-6">
        <h1 className="text-xl font-semibold">Control center</h1>
        <p className="text-sm text-white/70">Enter the control-center password to manage this project.</p>
        <PasswordField
            value={gatePw}
            onChange={setGatePw}
            placeholder="Password"
            autoComplete="current-password"
        />
        {gateErr && <p className="text-sm text-red-300">{gateErr}</p>}
        <button
          type="submit"
          disabled={busy || !gatePw}
          className="w-full rounded-lg bg-white py-2 font-medium text-black disabled:opacity-50"
        >
          {busy ? "Checking…" : "Open control center"}
        </button>
      </form>,
    );
  }

  const eventError = validateStep("event", draft);
const currentIndex = CONTROL_TABS.findIndex((tab) => tab.id === activeTab);

function moveTab(direction: -1 | 1) {
  const nextIndex = Math.max(
    0,
    Math.min(CONTROL_TABS.length - 1, currentIndex + direction),
  );
  setActiveTab(CONTROL_TABS[nextIndex].id);
}

return (
    <main className="h-dvh overflow-hidden bg-neutral-900 px-4 pb-6 text-white">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col">
        {/* Sticky top bar */}
        <header className="sticky top-0 z-40 -mx-4 flex items-center justify-between border-b border-white/10 bg-neutral-900/95 px-4 py-3 backdrop-blur">
          <a href="/create" className="flex items-center gap-2 font-semibold">
            <Mail aria-hidden="true" className="h-5 w-5" />
            <span>Lobby Invitations</span>
          </a>

          <div className="flex items-center gap-2">
            <a
              href={`/i/${encodeURIComponent(id)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 hover:bg-white/15"
              aria-label="Open guest invitation preview in a new tab"
            >
              <Eye aria-hidden="true" className="h-5 w-5" />
              <span className="hidden sm:inline">Preview</span>
            </a>

            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl bg-white/10 px-3 py-2 hover:bg-white/15">
                <Share2 aria-hidden="true" className="h-5 w-5" />
                <span className="hidden sm:inline">Share</span>
              </summary>

              <div className="absolute right-0 top-full z-50 mt-2 w-56 space-y-1 rounded-xl border border-white/10 bg-neutral-800 p-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => copy(`/i/${id}`, "guest")}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-white/10"
                >
                  <Copy aria-hidden="true" className="h-4 w-4" />
                  {copied === "guest" ? "Guest link copied" : "Copy guest link"}
                </button>
                <button
                  type="button"
                  onClick={() => copy(`/edit/${id}`, "control")}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-white/10"
                >
                  <Copy aria-hidden="true" className="h-4 w-4" />
                  {copied === "control" ? "Control link copied" : "Copy control-center link"}
                </button>
              </div>
            </details>
          </div>
        </header>

        {/* Project title tile */}
        <section className="my-3 shrink-0 rounded-2xl bg-white/5 p-4 sm:p-5">
          <p className="text-sm text-white/60">Control center</p>
          <h1 className="mt-1 text-xl font-semibold sm:text-2xl">
            {draft.title || "Untitled invitation"}
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Guest access: {draft.visibility === "private" ? "Password protected" : "Public"}
          </p>
        </section>

        {/* Tabs */}
        <nav
          aria-label="Invitation settings"
          className="z-30 -mx-4 mb-3 flex shrink-0 gap-2 overflow-x-auto bg-neutral-900 px-4 py-2"
        >
          {CONTROL_TABS.map(({ id: tabId, label, Icon }) => (
            <button
              key={tabId}
              type="button"
              aria-current={activeTab === tabId ? "page" : undefined}
              onClick={() => setActiveTab(tabId)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm ${
                activeTab === tabId
                  ? "bg-white text-neutral-900"
                  : "bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>

        <DesignWorkspace
          previewTools={
            activeTab === "envelope" ? (
              <StepEnvelope draft={draft} update={update} toolsOnly />
            ) : undefined
          }
          preview={
            <div id="control-preview" className="h-full scroll-mt-28">
              <DesignPreview
                draft={draft}
                view={
                  activeTab === "card"
                    ? "card"
                    : activeTab === "envelope"
                      ? "envelope"
                      : "closure"
                }
              />
            </div>
          }
        >
          {activeTab === "details" && (
            <section className="space-y-5">
              <h2 className="text-lg font-semibold">Event details</h2>
              <StepEvent draft={draft} update={update} />
              <StepHost draft={draft} update={update} />
            </section>
          )}

          {activeTab === "envelope" && (
            <StepEnvelope draft={draft} update={update} templatesOnly />
          )}

          {activeTab === "closure" && (
            <StepClosure draft={draft} update={update} controlsOnly />
          )}

          {activeTab === "card" && (
            <StepCard draft={draft} update={update} controlsOnly />
          )}

          {activeTab === "music" && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold">Song</h2>
              <StepMusic draft={draft} update={update} />
            </section>
          )}

          {activeTab === "privacy" && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold">Privacy</h2>
              <p className="text-sm text-white/60">
                Leave password fields empty to keep the existing passwords.
              </p>
              <StepAccess draft={draft} update={update} />
            </section>
          )}

          {activeTab === "settings" && (
            <section className="space-y-5 rounded-2xl bg-white/[0.04] p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-400/10 text-rose-200">
                  <AlertTriangle aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-semibold text-white">Delete this invitation</h2>
                  <p className="mt-1 text-sm leading-6 text-white/60">
                    Permanently remove this invitation and its guest link. This cannot be undone.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeletePhrase("");
                  setMsg(null);
                  setConfirmDelete(true);
                }}
                className="rounded-xl bg-red-600 px-4 py-2.5 font-medium text-white transition hover:bg-red-700/60"
              >
                Delete invitation
              </button>
            </section>
          )}
          {/* Sticky bottom actions */}
          <div className="fixed inset-x-0 bottom-0 z-50 shrink-0 border-t border-white/10 bg-neutral-900/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] backdrop-blur lg:sticky lg:inset-auto lg:bottom-0 lg:z-20 lg:mt-auto lg:px-4 lg:py-3">
            {eventError && (
              <p className="mb-2 text-sm text-amber-300">{eventError}</p>
            )}
            {msg && (
              <p className={`mb-2 text-sm ${msg.ok ? "text-emerald-300" : "text-red-300"}`}>
                {msg.text}
              </p>
            )}

            {isDirty && (
              <button
                type="button"
                onClick={save}
                disabled={busy || !!eventError}
                className="mb-2 w-full rounded-xl bg-white py-3 font-medium text-black disabled:opacity-40"
              >
                {busy ? "Saving…" : "Save changes"}
              </button>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => moveTab(-1)}
                disabled={currentIndex <= 0}
                className="flex-1 rounded-xl bg-white/10 py-3 disabled:opacity-40"
              >
                Back
              </button>

              <button
                type="button"
                onClick={() => moveTab(1)}
                disabled={currentIndex >= CONTROL_TABS.length - 1}
                className="flex-1 rounded-xl bg-white py-3 font-medium text-black disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </DesignWorkspace>

        {confirmDelete && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !busy) {
                setConfirmDelete(false);
                setDeletePhrase("");
              }
            }}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
              aria-describedby="delete-dialog-description"
              onSubmit={(event) => {
                event.preventDefault();
                void remove();
              }}
              className="w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-neutral-900 p-5 shadow-2xl sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/15 text-red-300">
                  <AlertTriangle aria-hidden="true" className="h-5 w-5" />
                </span>
                <button
                  type="button"
                  aria-label="Close delete confirmation"
                  disabled={busy}
                  onClick={() => {
                    setConfirmDelete(false);
                    setDeletePhrase("");
                  }}
                  className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <div>
                <h2 id="delete-dialog-title" className="text-lg font-semibold">
                  Delete invitation &quot;{draft.title || "Untitled invitation"}&quot;?
                </h2>
                <p id="delete-dialog-description" className="mt-2 text-sm leading-6 text-white/65">
                  This permanently deletes the invitation and its guest link. You cannot undo this action.
                </p>
              </div>

              <label htmlFor="delete-confirmation" className="block space-y-3 text-sm">
                <span className="block">Type <strong className="text-white">DELETE</strong> to confirm.</span>
                <input
                  id="delete-confirmation"
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  value={deletePhrase}
                  onChange={(event) => setDeletePhrase(event.target.value)}
                  disabled={busy}
                  className="block w-full rounded-xl border border-white/15 bg-white/5 px-3 py-3 text-white outline-none transition placeholder:text-white/35 focus:border-red-300 focus:ring-2 focus:ring-red-300/20"
                  placeholder="DELETE"
                />
              </label>

              {msg && !msg.ok && (
                <p role="alert" className="text-sm text-red-300">{msg.text}</p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setConfirmDelete(false);
                    setDeletePhrase("");
                  }}
                  className="min-w-0 rounded-xl bg-white/10 px-3 py-3 text-sm font-medium transition hover:bg-white/15 disabled:opacity-50 sm:px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy || deletePhrase.trim() !== "DELETE"}
                  className="min-w-0 rounded-xl bg-red-600 px-4 py-2.5 font-medium text-white transition hover:bg-red-700/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
                >
                  {busy ? "Deleting..." : "Delete forever"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
