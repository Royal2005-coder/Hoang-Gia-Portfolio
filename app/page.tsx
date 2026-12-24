import { Hero } from "@/components/Hero";
import { Metrics } from "@/components/Metrics";
import { Marquee } from "@/components/Marquee";
import { Showcase } from "@/components/Showcase";
import { SelectedWork } from "@/components/SelectedWork";
import { Architecture } from "@/components/Architecture";
import { Platform } from "@/components/Platform";
import { Observability } from "@/components/Observability";
import { Experience } from "@/components/Experience";
import { Honors } from "@/components/Honors";
import { About } from "@/components/About";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <Metrics />
      <Marquee />
      <Showcase />
      <SelectedWork />
      <Architecture />
      <Platform />
      <Observability />
      <Experience />
      <Honors />
      <About />
      <Footer />
    </>
  );
}
