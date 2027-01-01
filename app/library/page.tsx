import Link from "next/link";
import { Home } from "lucide-react";
import Library from "@/features/library/Library";

export const Metadata = {
    title : "My Library",
    description: "Browse and manage ur invitations"
};


export default function LibraryPage () {
    return (
        <main className="relative isolate min-h-svh overflow-x-clip bg-[#d98b5b] text-white ">

            <Link
                href="/"
                aria-label="Go to Home"
                title="Home"
                className="fixed left-4 top-4 z-50 hidden size-11 place-items-center rounded-full text-[#fff3d6] shadow-lg transition hover:bg-[#3d1d0d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5dfbb] sm:grid"
            >
                <Home size={30} aria-hidden="true"/>
            </Link>

            <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
                <div 
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage : "url('/art/parallax/sky-2.jpg')" }}    
                />

                <div className="absolute inset-0 bg-linear-to-b from-[#30241f]/35 via-[#8e4937]/35 to-[#d98b5b]/75" />
            </div>

            <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
                <img 
                    src="/art/parallax/potential-bg-trees-bg.png" 
                    alt="" 
                    className="absolute bottom-0 left-1/2 h-[58svh] w-auto max-w-none -translate-x-1/2 object-contain object-bottom opacity-80 sm:left-0 sm:h-auto sm:w-full sm:max-w-full sm:translate-x-0"
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-[#251d19]/65 to-transparent" />
            </div>


            <div className="mx-auto w-[min(92%,1100px)] py-12 sm:py-16">
                <header className="mb-10 text-center sm:mb-14">
                    <h1 
                        className="text-4xl font-semibold sm:text-6xl"
                        style={{ fontFamily : "var(--font-lora), serif" }}    
                    >
                        My library
                    </h1>
                    <p className="mt-3 text-base text-white/85 sm:text-lg">
                        Your invitations, all in one place.
                    </p>
                </header>

                <Library />
            </div>
        </main>
    );
}