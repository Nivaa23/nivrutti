"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/lib/profile";
import s from "./Navigation.module.css";

const Helmet3D = dynamic(() => import("@/components/Helmet3D"), { ssr: false });

const links = [
  { id: "home", label: "Home", href: "/" },
  { id: "about", label: "About", href: "/#about" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "contact", label: "Contact", href: "/#contact" },
] as const;
type LinkId = (typeof links)[number]["id"];

/** The link for what is on screen now, so the menu opens there. */
function currentLink(pathname: string): LinkId {
  if (pathname !== "/") return "projects";
  const sections = [["contact", "contact"], ["work", "projects"], ["skills", "skills"], ["about", "about"]] as const;
  for (const [section, link] of sections) {
    const top = document.getElementById(section)?.getBoundingClientRect().top;
    if (top !== undefined && top < window.innerHeight / 2) return link;
  }
  return "home";
}

const IMAGES = "/assets/images";
const HALF = "(max-width: 860px) 90vw, 50vw";

export default function Navigation({ onDark = false }: { onDark?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState(false); // pictures load when the button is first reached
  const [active, setActive] = useState<LinkId>("home");
  const [atTop, setAtTop] = useState(true);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // The name belongs to the first screen. After that only the button stays.
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While open, the page behind can't be scrolled or reached with the keyboard.
  useEffect(() => {
    const panel = menu.current;
    if (!open || !panel) return;
    const behind = [...document.querySelectorAll<HTMLElement>("main, footer")];
    behind.forEach((el) => (el.inert = true));
    const hold = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    panel.addEventListener("wheel", hold, { passive: false });
    panel.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => (el.inert = false));
      panel.removeEventListener("wheel", hold);
      panel.removeEventListener("touchmove", hold);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const toggle = () => {
    setArmed(true);
    if (!open) setActive(currentLink(pathname));
    setOpen(!open);
  };
  const picture = (id: LinkId, extra = "") => ({ className: `${s.picture} ${extra}`, "data-on": active === id });

  return (
    <header className={s.header} data-open={open} data-top={atTop} data-dark={onDark} data-active={active}>
      <div ref={menu} id="site-menu" role="navigation" aria-label="Main" className={s.menu} inert={!open}>
        {armed && (
          <div aria-hidden="true">
            <div {...picture("home", s.person)}>
              <Image src={`${IMAGES}/concept/portrait-clean.webp`} alt="" width={3258} height={3720} sizes={HALF} loading="eager" />
              <Image src={`${IMAGES}/concept/helmet-fitted.webp`} alt="" width={1629} height={1860} sizes={HALF} loading="eager" />
            </div>
            <div {...picture("about", s.person)}>
              <Image src={`${IMAGES}/menu/about-suit.webp`} alt="" width={1086} height={1240} sizes={HALF} loading="eager" />
            </div>
            <div {...picture("skills", s.roles)}>
              {profile.roles.map((role) => (
                <span key={role}>{role}</span>
              ))}
            </div>
            <div {...picture("projects", s.work)}>
              <Image src={`${IMAGES}/projects/cranial/dashboard.webp`} alt="" width={1920} height={1080} sizes="60vw" loading="eager" />
              <Image src={`${IMAGES}/concept/hotspot.webp`} alt="" width={585} height={1266} sizes="25vw" loading="eager" />
              <Image src={`${IMAGES}/concept/novance.webp`} alt="" width={585} height={1266} sizes="25vw" loading="eager" />
            </div>
            <div {...picture("contact", s.helmet)}>
              <Helmet3D active={open && active === "contact"} />
            </div>
          </div>
        )}
        <ul className={s.links}>
          {links.map((link) => (
            <li key={link.id}>
              <Link
                href={link.href}
                data-on={active === link.id}
                onClick={close}
                onPointerEnter={() => setActive(link.id)}
                onFocus={() => setActive(link.id)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className={s.contact}>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" onClick={close}>LinkedIn</a>
          <a href={`mailto:${profile.email}`} onClick={close}>Email me</a>
        </div>
      </div>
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
          onClick={toggle}
          onPointerEnter={() => setArmed(true)}
          onFocus={() => setArmed(true)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
