"use client";


import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import mail from "react-useanimations/lib/mail";
import CreateInvitationButton from "@/components/CreateInvitationButton";
import UseAnimations from "react-useanimations";


export default function SiteNavigation() {
    const pathName = usePathname();
    const [ createHovered , setCreateHovered ] = useState(false);

    const hidden = 
        pathName === '/create' 
        || pathName.startsWith("/i/") 
        || pathName.startsWith("/edit/")
        || pathName.startsWith("/community")
        || pathName.startsWith("/library");

    if(hidden) return null;

    return (
        <header className="site-nav-wrap">
            <nav className="site-nav" aria-label="Main navigation">
                <Link className="site-nav-brand" href="/" aria-label="Lobby invitations home">
                    <Image 
                        className="site-nav-logo"
                        src="/logo.svg"
                        alt=""
                        width={50}
                        height={50}
                    />
                    <span className="site-nav-wordmark" >Lobby Invitations</span>
                </Link>

                <div className="site-nav-links">
                    <Link href="/">Home</Link>
                    <Link href="/library">Library</Link> 
                    <Link href="/community">Community</Link>
                    <div 
                        className="site-nav-create" 
                        onPointerEnter={() => setCreateHovered(true)} 
                        onPointerLeave={() => setCreateHovered(false)}
                    >
                        <CreateInvitationButton href="/create">
                            <span className="flex w-full items-center justify-center gap-2 whitespace-nowrap">
                                <UseAnimations
                                    animation={mail}
                                    interaction="click-toggle"
                                    active={createHovered}
                                    size={24}
                                    aria-hidden='true'
                                />
                                Create Invitation
                            </span>
                        </CreateInvitationButton>
                    </div>
                </div>
            </nav>
        </header>
    );
}