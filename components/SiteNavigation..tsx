"use client";


import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";



export default function SiteNavigation() {
    const pathName = usePathname();

    const hidden = pathName === '/create' || pathName.startsWith("/i/") || pathName.startsWith("/edit/");

    if(hidden) return null;

    return (
        <header className="site-nav-wrap">
            <nav className="site-nav" aria-label="Main navigation">
                <Link className="site-nav-brand" href="/" aria-label="Lobby invitations home">
                    <Image 
                        className="site-nav-logo"
                        src="/next.svg"
                        alt="Next js"
                        width={92}
                        height={19}
                    />
                </Link>

                <div className="site-nav-links">
                    <Link href="/">Home</Link>
                    {/* Gonna build the library next it will contain thgee page wityh my invitations */}
                    <Link href="/">Library</Link> 
                    <Link href="/community">Community</Link>
                    <Link className="site-nav-cta" href="/create">Explore</Link>
                </div>
            </nav>
        </header>
    );
}