"use client";

import { useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import { projects, projectCategories, type ProjectCategory } from "@/data/projects";
import { profile } from "@/lib/profile";
import s from "./ProjectsArchive.module.css";

const WORK = "/assets/images/projects";
const HD = "/assets/images/concept";

interface Card {
  id: string;
  name: string;
  line: string;
  type: string;
  color: string;
  /** One browser screen, or three phone screens with the main one first. */
  screens: string[];
}

/** In the order they are shown. The colours match the homepage. */
const cards: Card[] = [
  {
    id: "cranial-space",
    name: "Cranial Space",
    line: "Structured feedback and design challenges for UI/UX designers.",
    type: "Web platform",
    color: "#a9d0ff",
    screens: [`${WORK}/cranial/dashboard.webp`],
  },
  {
    id: "hotspot-mobile",
    name: "HotSpot",
    line: "Shows how busy a bar is before you get there.",
    type: "Mobile app",
    color: "#10131f",
    screens: [`${HD}/hotspot.webp`, `${WORK}/hotspot/friends.webp`, `${WORK}/hotspot/activity.webp`],
  },
  {
    id: "happihosts",
    name: "Happihosts",
    line: "Create invitations, send them and track every RSVP.",
    type: "Web app",
    color: "#e9b9a6",
    screens: [`${WORK}/happihosts/library.webp`],
  },
  {
    id: "fama-agriculture",
    name: "FAMA",
    line: "Connects communities with sustainable farming.",
    type: "Website",
    color: "#2f6b3a",
    screens: [`${WORK}/fama/hero.webp`],
  },
  {
    id: "novance-ai",
    name: "Novance AI",
    line: "Credit score and spending, explained in plain terms.",
    type: "Mobile app",
    color: "#bfead3",
    screens: [`${HD}/novance.webp`, `${WORK}/novance/insights.webp`, `${WORK}/novance/history.webp`],
  },
  {
    id: "bombay-spices",
    name: "Bombay Spices",
    line: "Rewards, promotions and customer behaviour in one place.",
    type: "Dashboard",
    color: "#ff8a4c",
    screens: [`${WORK}/bombay/analytics.webp`],
  },
  {
    id: "kotak-redesign",
    name: "Kotak Mahindra Bank",
    line: "A clearer, simpler redesign of the mobile banking app.",
    type: "App redesign",
    color: "#0b3a78",
    screens: [`${WORK}/kotak/login.webp`, `${WORK}/kotak/home.webp`, `${WORK}/kotak/settings.webp`],
  },
  {
    id: "utility-pay",
    name: "Utility Pay",
    line: "Track and pay every household bill from one app.",
    type: "Mobile app",
    color: "#ffc93c",
    screens: [`${WORK}/utility/home.webp`, `${WORK}/utility/bills.webp`, `${WORK}/utility/payments.webp`],
  },
  {
    id: "snackstop-erp",
    name: "SnackStop",
    line: "Sales, stock and performance across every store.",
    type: "Dashboard",
    color: "#8fbbff",
    screens: [`${WORK}/snackstop/sales.webp`],
  },
  {
    id: "parul-university",
    name: "Parul University",
    line: "A student portal that is easier to read and get around.",
    type: "Portal redesign",
    color: "#f2b8c0",
    screens: [`${WORK}/parul/attendance.webp`],
  },
  {
    id: "punccrt",
    name: "PUNCCRT 2025",
    line: "The official site for a national cancer research conference.",
    type: "Website",
    color: "#2f5fe0",
    screens: [`${WORK}/punccrt/overview.webp`],
  },
];

type Filter = "all" | ProjectCategory;

const inFilter = (id: string, filter: Filter) =>
  filter === "all" || projects.some((p) => p.id === id && p.categories.includes(filter));

const filters = [{ id: "all" as Filter, label: "All" }, ...projectCategories].map((f) => ({
  ...f,
  count: cards.filter((c) => inFilter(c.id, f.id)).length,
}));

export default function ProjectsArchive() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = cards.filter((c) => inFilter(c.id, filter));

  const choose = (next: Filter) => {
    if (next === filter) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !document.startViewTransition) {
      setFilter(next);
      return;
    }
    // Cards that stay glide to their new place instead of blinking out and in.
    document.startViewTransition(() => flushSync(() => setFilter(next)));
  };

  return (
    <div className={s.page}>
      <Navigation />

      <main>
        <header className={s.head}>
          <h1>All Projects</h1>
          <p>Apps, dashboards and websites I’ve designed, from first research to finished screens.</p>
          <div className={s.filters} role="group" aria-label="Filter projects">
            {filters.map((f) => (
              <button key={f.id} type="button" aria-pressed={f.id === filter} onClick={() => choose(f.id)}>
                {f.label} <span>{f.count}</span>
              </button>
            ))}
          </div>
          <p className={s.status} role="status">
            {`Showing ${shown.length} projects`}
          </p>
        </header>

        {/* An odd number of projects opens with a full-width one, so no row is left half empty. */}
        <div className={s.grid} data-odd={shown.length % 2 === 1}>
          {shown.map((card, i) => {
            const phones = card.screens.length > 1;
            return (
              <Link
                key={card.id}
                href={`/projects/${card.id}`}
                className={s.card}
                style={{ viewTransitionName: `project-${card.id}` } as CSSProperties}
              >
                <span className={`${s.field} ${phones ? s.phones : s.browser}`} style={{ background: card.color }}>
                  {card.screens.map((src, n) => (
                    <span key={src} className={s.screen}>
                      <Image
                        src={src}
                        alt=""
                        fill
                        preload={i === 0 && n === 0}
                        sizes={phones ? "(max-width: 860px) 32vw, 20vw" : "(max-width: 860px) 90vw, 82vw"}
                      />
                    </span>
                  ))}
                </span>
                <span className={s.caption}>
                  <strong>{card.name}</strong>
                  <span>{card.type}</span>
                  <span className={s.line}>{card.line}</span>
                </span>
              </Link>
            );
          })}
        </div>

        <section id="contact" className={s.contact}>
          <h2>Let’s create something amazing together</h2>
          <div>
            <p>I’m currently available for freelance projects and open to discussing new opportunities.</p>
            <div className={s.actions}>
              <a href={`mailto:${profile.email}`} className={s.button}>
                Say hello
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
