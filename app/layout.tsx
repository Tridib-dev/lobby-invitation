import type { Metadata } from "next";
import { Geist, Geist_Mono  , Bitter , Lora , Manrope} from "next/font/google";
import "./globals.css";
import localFont from "next/font/local";
import StyledComponentsRegistry from "@/components/StyledComponentsRegistry";
import NextTopLoader from 'nextjs-toploader';
import SiteNavigation from "@/components/SiteNavigation.";



const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});


const tanker = localFont({
  src: "./fonts/Tanker-Regular.otf",
  variable: "--font-tanker",
});

const clashDisplay = localFont({
  src: [
    { path: "./fonts/ClashDisplay-Regular.otf", weight: "400" },
    { path: "./fonts/ClashDisplay-Semibold.otf", weight: "600" },
    { path: "./fonts/ClashDisplay-Bold.otf", weight: "700" },
  ],
  variable: "--font-clash-display",
});

const clashGrotesk = localFont({
  src: "./fonts/ClashGrotesk-Variable.woff2",
  variable: "--font-clash-grotesk",
});

const tricaNeon = localFont({
  src: "./fonts/TricaNeon[wght].woff2",
  variable: "--font-trica-neon",
})

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lobby Invitations",
  description: "Create a awesome envelope invitation, share the link with ur folks , manage it later and live in the moment",
  metadataBase : new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  applicationName : "Lobby Invitations",
  openGraph : {
    type : "website",
    siteName : "Lobby Invitations",
    title : "Lobby Invitations",
    description : "Create a awesome envelope invitation, share the link with ur folks , manage it later and live in the moment",
    images : [
      {
        url: "/og/Demo.png",
        width: 1200,
        height: 630,
        alt: "Lobby Invitations",
      },
    ]
  },

  twitter : {
    card: "summary_large_image",
    title: "Lobby Invitations",
    description: "Create a beautiful invitation, share it with your folk, and manage it in one place.",
    images: ["/og/Demo.png"], 
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lora.variable} ${manrope.variable}`}>
      <body>
        <NextTopLoader 
          color="#f0d7a7"
          height={3} 
          showSpinner={false}
        />
        <StyledComponentsRegistry>
          <SiteNavigation />
          {children}
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
