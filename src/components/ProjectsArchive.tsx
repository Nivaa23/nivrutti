"use client";

import { useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import ContactBand from "@/components/ContactBand";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import Screens from "@/components/Screens";
import { projects, projectCategories, type ProjectCategory } from "@/data/projects";
import { work } from "@/data/work";
import s from "./ProjectsArchive.module.css";

type Filter = "all" | ProjectCategory;

const inFilter = (id: string, filter: Filter) =>
  filter === "all" || projects.some((p) => p.id === id && p.categories.includes(filter));

const filters = [{ id: "all" as Filter, label: "All" }, ...projectCategories].map((f) => ({
  ...f,
  count: work.filter((c) => inFilter(c.id, f.id)).length,
}));

export default function ProjectsArchive() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = work.filter((c) => inFilter(c.id, filter));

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
          {shown.map((card, i) => (
            <Link
              key={card.id}
              href={`/projects/${card.id}`}
              className={s.card}
              style={{ viewTransitionName: `project-${card.id}` } as CSSProperties}
            >
              <Screens work={card} screens={card.cover} wide={i === 0 && shown.length % 2 === 1} preload={i === 0} />
              <span className={s.caption}>
                <strong>{card.name}</strong>
                <span>{card.type}</span>
                <span className={s.line}>{card.line}</span>
              </span>
            </Link>
          ))}
        </div>

        <ContactBand />
      </main>

      <Footer />
    </div>
  );
}
