"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export interface ScrollState {
  scrollY: number;
  progress: number;
  velocity: number;
}

export const scrollState: ScrollState = {
  scrollY: 0,
  progress: 0,
  velocity: 0,
};

type ScrollListener = (state: ScrollState) => void;
const listeners = new Set<ScrollListener>();

export function subscribeScroll(listener: ScrollListener): () => void {
  listeners.add(listener);
  listener(scrollState);
  return () => {
    listeners.delete(listener);
  };
}

function publishScroll(scrollY: number, progress: number, velocity: number) {
  scrollState.scrollY = scrollY;
  scrollState.progress = progress;
  scrollState.velocity = velocity;
  listeners.forEach((listener) => listener(scrollState));
}

export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const trigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          publishScroll(self.scroll(), self.progress, Math.abs(self.getVelocity()));
        },
      });
      publishScroll(trigger.scroll(), trigger.progress, 0);
      return () => {
        trigger.kill();
      };
    }

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      publishScroll(e.scroll, e.progress, Math.abs(e.velocity));
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -68 });
    };
    document.addEventListener("click", onAnchorClick);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
