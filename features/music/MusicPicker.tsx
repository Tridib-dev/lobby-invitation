"use client";

import { useEffect, useRef, useState } from "react";
import { MIN_LOOP, PREVIEW_SECONDS, type MusicPack } from "@/src/lib/music";
import { useAudioLoop } from "./useLoopAudio";
import { Check, Minus, Pause, Play, Search, X } from "lucide-react";


type Result = {
  trackId: number;
  name: string;
  artist: string;
  artwork: string;
};

export default function MusicPicker({
  value,
  onChange,
}: {
  value?: MusicPack;
  onChange: (music?: MusicPack) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [previewingId, setPreviewingId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const previewRef = useRef<HTMLAudioElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const selectedTrackRef = useRef<HTMLElement | null>(null);

  const selectedAudio = useAudioLoop(
    value?.trackId,
    value?.start ?? 0,
    value?.end ?? PREVIEW_SECONDS,
  );

  const searching = query.trim().length >= 2;

  useEffect(() => {
    const term = query.trim();

    if (term.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setBusy(true);
      setError("");

      try {
        const response = await fetch(
          `/api/music/search?q=${encodeURIComponent(term)}`,
          { signal: controller.signal },
        );
        const data = await response.json();

        if (!response.ok) throw new Error("Search failed");
        setResults(data.tracks ?? []);
      } catch (cause) {
        if ((cause as Error).name !== "AbortError") {
          setError("Could not search right now. Try again.");
        }
      } finally {
        if(!controller.signal.aborted) setBusy(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    if(!value?.trackId) return;

    requestAnimationFrame(() => {
      selectedTrackRef.current?.scrollIntoView({
        behavior : "smooth",
        block : "start",
      });
    });
  },[value?.trackId])

  useEffect(() => {
    return () => {
      previewRef.current?.pause();
      previewRef.current = null;
    };
  }, []);

  function stopResultPreview() {
    previewRef.current?.pause();
    previewRef.current = null;
    setPreviewingId(null);
  }

  async function toggleResultPreview(track: Result) {
    if (previewingId === track.trackId) {
      stopResultPreview();
      return;
    }

    stopResultPreview();

    const audio = new Audio(`/api/music/${track.trackId}/audio`);
    previewRef.current = audio;
    setPreviewingId(track.trackId);

    audio.addEventListener(
      "ended",
      () => {
        if (previewRef.current === audio) stopResultPreview();
      },
      { once: true },
    );

    try {
      await audio.play();
    } catch {
      if (previewRef.current === audio) {
        setError("Could not play this preview. Try another song.");
        stopResultPreview();
      }
    }
  }

  function confirmSong(track: Result) {
    stopResultPreview();
    selectedAudio.stop();

    onChange({
      trackId: track.trackId,
      name: track.name,
      artist: track.artist,
      artwork: track.artwork,
      start: 0,
      end: PREVIEW_SECONDS,
    });
  }

  function removeSong() {
    stopResultPreview();
    selectedAudio.stop();
    onChange(undefined);
  }

  return (
    <div className="space-y-5">
      <style>
        {`
          @keyframes picker-eq {
            0%, 100% { transform: scaleY(0.25); }
            50% { transform: scaleY(1); }
          }
          .picker-eq-bar {
            animation: picker-eq 900ms ease-in-out infinite;
            transform-origin: bottom;
          }
          .picker-eq-bar:nth-child(2) { animation-delay: -300ms; }
          .picker-eq-bar:nth-child(3) { animation-delay: -600ms; }
          .picker-eq-bar:nth-child(4) { animation-delay: -150ms; }
          @media (prefers-reduced-motion: reduce) {
            .picker-eq-bar { animation: none; }
          }
        `}
      </style>

      <header>
        <h1 className="text-xl font-semibold text-white">Choose a song</h1>
        <p className="mt-1 text-sm text-white/60">
          Add music to play as your invitation opens.
        </p>
      </header>

      {value && (
        <section
          ref={selectedTrackRef}
          className="scroll-mt-4 flex items-center gap-3 rounded-2xl bg-emerald-950/50 p-3"
        >
          <img src={value.artwork} alt="" className="h-14 w-14 rounded-xl object-cover"/>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-white">{value.name}</p>
            <p className="truncate text-sm text-white/60">{value.artist}</p>
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-300">
              <span aria-hidden="true">✓</span>
              Selected
            </span>
          </div>
          <button
            type="button"
            onClick={removeSong}
            aria-label="Remove selected song"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-white/20"
          >
            <Minus aria-hidden="true" className="h-4 w-4" />
          </button>
        </section>
      )}

      {value && (
        <section className="space-y-4 rounded-2xl bg-white/5 p-4">
          <h2 className="font-medium text-white">Choose the song segment</h2>

          <label className="block text-sm text-white/75">
            Starts at {value.start}s
            <input
              type="range"
              min={0}
              max={value.end - MIN_LOOP}
              value={value.start}
              onChange={(event) =>
                onChange({ ...value, start: Number(event.target.value) })
              }
              className="mt-2 w-full accent-white"
            />
          </label>

          <label className="block text-sm text-white/75">
            Ends at {value.end}s
            <input
              type="range"
              min={value.start + MIN_LOOP}
              max={PREVIEW_SECONDS}
              value={value.end}
              onChange={(event) =>
                onChange({ ...value, end: Number(event.target.value) })
              }
              className="mt-2 w-full accent-white"
            />
          </label>

          <button
            type="button"
            disabled={!selectedAudio.ready}
            onClick={() =>
              selectedAudio.playing
                ? selectedAudio.stop()
                : selectedAudio.play()
            }
            className="rounded-xl bg-white px-4 py-2 font-medium text-black disabled:opacity-50"
          >
            {selectedAudio.playing ? "Stop segment preview" : "Preview selected segment"}
          </button>
        </section>
      )}

      <div className="relative">
        <Search aria-hidden="true" className="h-4 w-4 pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/60" /> 
        <input
          ref={searchInputRef}
          value={query}
          onChange={(event) => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            setError("");

            if (nextQuery.trim().length < 2) {
              setResults([]);
              setBusy(false);
            } else {
              setBusy(true);
            }
          }}
          placeholder="Search songs or artists"
          aria-label="Search songs or artists"
          className="w-full rounded-xl bg-white/10 py-3 pl-11 pr-4 text-white outline-none placeholder:text-white/45 focus:ring-2 focus:ring-white/40"
        /> 
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setBusy(false);
              setError("");
              searchInputRef.current?.focus();
            }}
            aria-label="Clear song search"
            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>

      {!searching && !value && (
        <div className="flex flex-col items-center py-4 text-center">
          <img src="/animations/song-search.svg" alt="" className="h-36 w-36 object-contain" />
          <p className="mt-3 max-w-xs text-sm text-white/60">
            Search for a song, play a preview, then confirm it with the check.
          </p>
          <p className="mt-3 text-center text-[11px] text-white/40">
            Song previews and artwork provided by Apple.
          </p>
        </div>
      )}

      {searching && busy && (
        <ul aria-label="Loading songs" className="space-y-1" >
          {[ 0 , 1 , 2 , 3].map((item) => (
            <li key={item} className="flex animate-pulse items-center gap-3 rounded-xl p-2">
              <div className="h-12 w-12 shrink-0 rounded-lg bg-white/10" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-white/10" />
              </div>
              <div className="h-8 w-8 shrink-0 rounded-full bg-white/10" />
              <div className="h-10 w-10 shrink-0 rounded-full bg-white/10" />
            </li> 
          ))}
        </ul>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}

      {results.length > 0 && (
        <ul className="space-y-1">
          {results.map((track) => {
            const isPlaying = previewingId === track.trackId;

            return (
              <li key={track.trackId}>
                <div className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/5">
                  <button
                    type="button"
                    onClick={() => void toggleResultPreview(track)}
                    aria-label={`${isPlaying ? "Stop" : "Play"} preview: ${track.name}`}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                      <img src={track.artwork} alt="" className="h-full w-full object-cover"/>
                      
                      {isPlaying && (
                        <span aria-label="Playing preview" className="absolute bottom-1 left-1 flex h-4 items-end gap-0.5 rounded bg-black/60 px-1 py-0.5">
                          {[0,1,2,3].map((bar) => (
                            <i key={bar} className="picker-eq-bar h-full w-0.5 rounded-sm bg-white" />
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-white">
                        {track.name}
                      </span>
                      <span className="block truncate text-xs text-white/60">
                        {track.artist}
                      </span>
                    </span>

                    {isPlaying ? (
                      <Pause aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-300" />
                    ) : (
                      <Play aria-hidden="true" className="h-4 w-4 shrink-0 text-white/70" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => confirmSong(track)}
                    aria-label={`Select ${track.name}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-lg font-bold text-black hover:bg-emerald-500"
                  >
                    <Check aria-hidden="true" className="h-4 w-4 text-white" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {searching && !busy && !error && results.length === 0 && (
        <p className="text-sm text-white/55">No matching songs found.</p>
      )}
      

    </div>
  );
}