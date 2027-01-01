"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { profile } from "@/lib/profile";
import s from "./Navigation.module.css";

const cards = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/#about" },
      { label: "Skills", href: "/#skills" },
      { label: "Contact", href: "/#contact" },
    ],
  },
  { title: "Work", links: [{ label: "All Projects", href: "/projects" }] },
  {
    title: "Connect",
    links: [
      { label: "LinkedIn", href: profile.linkedin },
      { label: "Email Me", href: `mailto:${profile.email}` },
    ],
  },
];

export default function Navigation({ onDark = false }: { onDark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const button = useRef<HTMLButtonElement>(null);

  // The name belongs to the first screen. After that only the button stays.
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={s.header} data-open={open} data-top={atTop} data-dark={onDark}>
      <div className={s.scrim} onClick={close} aria-hidden="true" />
      <div className={s.bar}>
        <Link href="/" className={s.logo} onClick={close} inert={!atTop && !open}>
          {profile.name}
        </Link>
        <button
          ref={button}
          type="button"
          className={s.toggle}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
      <div role="navigation" id="site-menu" className={s.cards} aria-label="Main" inert={!open}>
        {cards.map((card) => (
          <div key={card.title} className={s.card}>
            <h2>{card.title}</h2>
            <ul>
              {card.links.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith("/") ? (
                    <Link href={link.href} onClick={close}>{link.label}</Link>
                  ) : (
                    <a
                      href={link.href}
                      onClick={close}
                      {...(link.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </header>
  );
}
