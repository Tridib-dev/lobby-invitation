import Footer from "@/components/landing-page/Footer";
import Hero from "@/components/landing-page/Hero";
import Leaves from "@/components/landing-page/Leaves";
import CloudReveal from "@/components/landing-page/CloudReveal";
import MyInvitationPreview from "@/components/landing-page/MyInvitationPreview";
import CommunityPreview from "@/components/landing-page/CommunityPreview";
import Pigeon from "@/components/pigeon/Pigeon";
import LandingSmoothScroll from "@/components/landing-page/LandingSmoothScroll";

 

export default function Home() {
  return (
    <LandingSmoothScroll>
      <main>
        <Pigeon />
        <Hero />
        {/* one continuous day sky that drifts toward sunset, then the footer takes over */}
        <div
          className="relative isolate z-10"
          style={{
            background:
              "linear-gradient(180deg, #9fbfc0 0%, #bf7668 56%, rgba(232,141,66,.88) 82%, #e88d42 100%)",
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(215,137,91,.14) 0%, rgba(193,91,76,.28) 58%, rgba(162,55,54,.42) 100%), url('/art/parallax/sky.webp')",
              backgroundSize: "100% 100%, cover",
              backgroundPosition: "center, center top",
              backgroundRepeat: "no-repeat",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 7%, black 82%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 7%, black 82%, transparent 100%)",
            }}
          />
          <div className="relative z-10">
            <CloudReveal />
            <div className="relative">
              <Leaves count={12} seed={1} />
              <MyInvitationPreview />
            </div>
          </div>
        </div>
        <div data-community-section className="relative isolate z-10">
          <div className="relative z-10">
            <Leaves count={10} seed={5} />
            <CommunityPreview />
          </div>
        </div>
        <Footer />
      </main>
    </LandingSmoothScroll>
  );
}



// use this if somerthing goes wrong as ffallback while using the application:

    // <main className="min-h-screen bg-neutral-900 p-4 text-white">
    //   <div className="mx-auto w-full max-w-3xl space-y-12 py-12">
    //     <header className="space-y-4 text-center">
    //       <h1 className="text-4xl font-semibold">Lobby Invitations</h1>
    //       <p className="text-white/70">
    //         Create a beautiful 3D envelope invitation,share the link and manage it later. No account needed.
    //       </p>
    //       <Link
    //         href="/create"
    //         className="inline-block rounded-lg bg-white px-6 py-3 font-medium text-black"
    //       >
    //         Create an invitation
    //       </Link>
    //     </header>
    //     <MyInvitations />
    //     <Community />
    //   </div>
    // </main>
