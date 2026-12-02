import type { ReactNode } from "react";

export default function DesignWorkSpace({
  preview,
  previewTools,
  children,
}: {
  preview: ReactNode;
  previewTools?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-0 flex-1 grid-rows-[minmax(260px,36dvh)_minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] lg:grid-rows-1 lg:gap-6">
      {/* Fixed preview area: top on mobile, left on desktop */}
      <div className="min-h-0 min-w-0">
        <div
            className={
                previewTools
                    ? "grid h-full min-h-0 grid-cols-[minmax(0,1fr)_56px] gap-1 lg:grid-cols-[minmax(0,1fr)_88px] lg:gap-2"
                    : "h-full min-h-0"
            }
            >
            <div className="h-full min-h-0 min-w-0 overflow-hidden rounded-2xl bg-black/30">
                {preview}
            </div>

            {previewTools && (
                <div className="h-full min-h-0 min-w-0">
                {previewTools}
                </div>
            )}
        </div>
      </div>

      {/* Only this editor panel scrolls */}
      <div className="flex h-full min-h-0 min-w-0 flex-col overflow-y-auto overscroll-contain pb-28 lg:pb-4">
        {children}
      </div>
    </div>
  );
}
