import type { Metadata } from "next";
import { Inter_Tight, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { SmoothScroll } from "@/components/SmoothScroll";
import { BackgroundStream } from "@/components/BackgroundStream";
import { DataSpine } from "@/components/DataSpine";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const interTight = Inter_Tight({
  variable: "--font-body",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Nguyễn Tô Hoàng Gia — AI & Data Engineer",
  description:
    "Portfolio of Nguyễn Tô Hoàng Gia, AI & Data Engineer working on MLOps and data platforms: Medallion warehouses, Text-to-SQL, and production ML on Kubernetes.",
  openGraph: {
    title: "Nguyễn Tô Hoàng Gia — AI & Data Engineer",
    description:
      "Data platforms, Text-to-SQL and production ML on Kubernetes. 3M+ records, 97.3% Text-to-SQL accuracy, 99.5% availability.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${interTight.variable}`}>
      <body>
        <BackgroundStream />
        <a className="skip-link" href="#work">
          Skip to selected work
        </a>
        <Nav />
        <DataSpine />
        <main>{children}</main>
        <SmoothScroll />
      </body>
    </html>
  );
}
