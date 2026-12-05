"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import InvitationSection, { type InvitationSectionProps } from "@/components/landing-page/InvitationSection";
import { loadMine } from "@/src/lib/myProjects";

export default function MyInvitationPreview() {
  const [items, setItems] = useState<InvitationSectionProps[]>([]);

  useEffect(() => {
    const refresh = () => {
      setItems(loadMine().map((project) => ({
        id: project.id,
        title: project.title,
        viewing: project.visibility === "private" ? "Password" : "Public",
        control: project.manageAccess === "password" ? "Password" : "Open",
        createdAt: Date.parse(project.createdAt) || 0,
      })));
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
    <InvitationSection
      title="My invitations"
      blurb="The newest ones sit on top."
      items={items}
      hrefPrefix="/edit"
      paged
      empty={
        <>
          You haven&apos;t made one yet. {" "}
          <Link href="/create" className="font-bold underline">Create your first</Link>.
        </>
      }
    />
  );
}
