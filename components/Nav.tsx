"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/data";

const LINKS = [
  { href: "#showcase", label: "Showcase", id: "showcase" },
  { href: "#work", label: "Work", id: "work" },
  { href: "#platform", label: "Platform", id: "platform" },
  { href: "#grafana", label: "Grafana", id: "grafana" },
  { href: "#experience", label: "Experience", id: "experience" },
  { href: "#contact", label: "Contact", id: "contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={scrolled ? "nav nav-scrolled" : "nav"}>
      <div className="wrap nav-inner">
        <a className="nav-brand" href="#top" onClick={() => setOpen(false)}>
          <span className="nav-brand-dot" aria-hidden="true" />
          Nguyễn Tô Hoàng Gia
        </a>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className={active === link.id ? "nav-link-active" : undefined}
              aria-current={active === link.id ? "true" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a className="nav-github" href={profile.github} target="_blank" rel="noreferrer">
          GitHub <span aria-hidden="true">↗</span>
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>

      <div
        id="mobile-menu"
        className={open ? "mobile-menu mobile-menu-open" : "mobile-menu"}
        aria-hidden={!open}
      >
        <nav className="mobile-menu-links" aria-label="Mobile">
          {LINKS.map((link, i) => (
            <a
              key={link.id}
              href={link.href}
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
            >
              <span className="mobile-menu-index">{String(i + 1).padStart(2, "0")}</span>
              {link.label}
            </a>
          ))}
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
            tabIndex={open ? 0 : -1}
          >
            <span className="mobile-menu-index">↗</span>
            GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}
