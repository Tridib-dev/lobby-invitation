"use client";

import { useEffect, useState } from "react";
import InvitationSection, { type InvitationSectionProps } from "@/components/landing-page/InvitationSection";

type ApiProject = {
  id: string;
  title: string;
  visibility: "public" | "private";
  createdAt: string;
};

export default function CommunityPreview() {
  const [items, setItems] = useState<InvitationSectionProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/projects?q=", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load invitations");
        return response.json() as Promise<{ items: ApiProject[] }>;
      })
      .then((data) => {
        if (cancelled) return;
        setItems(data.items.map((project) => ({
          id: project.id,
          title: project.title,
          viewing: project.visibility === "private" ? "Password" : "Public",
          createdAt: Date.parse(project.createdAt) || 0,
        })));
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const empty = error
    ? "Couldn’t load community invitations. Please refresh."
    : loading
      ? "Loading community invitations…"
      : "No invitations have been shared yet.";

  return (
    <InvitationSection
      title="From the community"
      blurb="Invitations people chose to share."
      items={items.slice(0, 6)}
      hrefPrefix="/i"
      cta={{ href: "/community", label: "See everything in the community" }}
      empty={empty}
      loading={loading}
    />
  );
}
