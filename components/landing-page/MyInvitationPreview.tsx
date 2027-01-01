"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import InvitationSection, { type InvitationSectionProps } from "@/components/landing-page/InvitationSection";
import { loadMine } from "@/src/lib/myProjects";
import { EmptyStateFolder } from "./EmptyStateFolder";

export default function MyInvitationPreview() {
  const [items, setItems] = useState<InvitationSectionProps[]>([]);
  const [loading , setLoading] = useState(true);

  useEffect(() => {
    const refresh = () => {
      setItems(loadMine().map((project) => ({
        id: project.id,
        title: project.title,
        viewing: project.visibility === "private" ? "Password" : "Public",
        control: project.manageAccess === "password" ? "Password" : "Open",
        createdAt: Date.parse(project.createdAt) || 0,
      })));
      setLoading(false);
    };

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("lobby:mine-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("lobby:mine-updated", refresh);
    };
  }, []);

  return (
    <div id="library" className="scroll-mt-24">
      <InvitationSection
        title="My invitations"
        blurb="Invitations created by you"
        items={items}
        hrefPrefix="/edit"
        paged
        empty={
          <EmptyStateFolder />
        }
        loading={loading}
      />
    </div>
  );
}
