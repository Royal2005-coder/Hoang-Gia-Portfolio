import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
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

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Nguyễn Tô Hoàng Gia | AI & Data Platform Engineer",
  description:
    "Portfolio of Nguyễn Tô Hoàng Gia, AI & Data Engineer building streaming lakehouses, data contracts, Text-to-SQL semantic layers, and Kubernetes MLOps platforms.",
  openGraph: {
    title: "Nguyễn Tô Hoàng Gia | AI & Data Platform Engineer",
    description:
      "Streaming lakehouses, 39 Zero-PII schema contracts, 24 dbt Gold models, 97.3% Text-to-SQL accuracy, and Kubernetes MLOps platforms.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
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
