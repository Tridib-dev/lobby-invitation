import type { Metadata } from "next";
import { sql } from "@/src/server/db";
import InviteGate from "@/components/InviteGate";
import { ProjectView } from "@/src/lib/projectsClient";
import { encodeInvitePayload } from "@/src/lib/codec";


type Props = { params : Promise<{ id : string }> };

async function load(id : string) {
    if (!/^[A-Za-z0-9_-]{6,12}$/.test(id)) return null;
    const rows = await sql`
        select id, title, location, host_name, message, starts_at, design, visibility
        from projects where id = ${id}`;
    return rows[0] ?? null;
}


export async function generateMetadata({params} : Props ) : Promise<Metadata>  {
    const { id } = await params;
    const p = await load(id);
    if(!p) return { title : "Invitation not found" };
    if (p.visibility === "private") {
        return { title : "A private invitation" , description : "Enter a password to open this invitation."};
    }
    const startsAt = new Date(p.starts_at);
    const when = new Date(p.start_at).toLocaleString("en-IN" , {
        dateStyle : "full",
        timeStyle : "short",
        timeZone : "Asia/Kolkata",
    });
    const title = `You're invited to ${p.title}`;
    const description = [
        `Join us to celebrate ${p.title}.`,
        p.host_name ? `Hosted by ${p.host_name}.` : "",
        `The celebration is on ${when}.`,
        p.location ? `Join us at ${p.location}.` : "",
        "Open your invitation for the full event details.",
        ].filter(Boolean).join(" ");

    const payload = encodeInvitePayload({
        v : 1,
        title : p.title,
        host : p.host_name ?? "",
        guest: "",
        date: startsAt.toISOString(),
        location: p.location ?? "",
        note: p.message ?? "",
        template: "envelope",
        accent: "#ec3750",
    })
    const image = `/api/og?p=${encodeURIComponent(payload)}`;


    return {
        title,
        description,
        openGraph: {
            type: "website",
            title,
            description,
            images: [{ url: image, width: 1200, height: 630, alt: title }],
            siteName: "Lobby Invitations",
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
        images: [image],
        },
    };
}

export default async function  InvitePage({ params } : Props ) {
    const { id } = await params;
    const p = await load(id);
    if(!p) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-neutral-900 p-6 text-white">
                This invitation does not exist or was deleted.
            </main>
        );
    }

    const initial : ProjectView = 
    p.visibility === "private"
        ? { locked : true , id : p.id , visibility : "private"}
        : {
            id : p.id,
            title : p.title,
            location : p.location,
            hostName : p.host_namel,
            message : p.message,
            startsAt : new Date(p.starts_at).toISOString(),
            design : p.design,
            visibility : "public",
        };
    return <InviteGate id= {p.id} initial = {initial} />
}