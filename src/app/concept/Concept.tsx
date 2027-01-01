"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import FluidReveal from "@/components/FluidReveal";
import s from "./concept.module.css";

const IMG = "/assets/images/concept";
const WORK = "/assets/images/projects";
const HEAD = {
  portrait: `${IMG}/me-colour.webp`,
  helmet: `${IMG}/helmet-fit.webp`,
  glass: `${IMG}/helmet-glass.webp`,
};

const statement =
  "Anyone can see a screen. I care about what holds it up: the order, the spacing, the question you never had to ask.";

const chapters = [
  {
    id: "cranial-space",
    name: "Cranial Space",
    image: "cranial",
    size: [1440, 1024],
    tone: s.lavender,
    kind: s.wide,
    before: "Designers were getting random, subjective feedback from social media.",
    after: "I gave critique a structure: a score, a thread, and a report you can put in your portfolio.",
  },
  {
    id: "hotspot-mobile",
    name: "HotSpot",
    image: "hotspot",
    size: [585, 1266],
    tone: s.ink,
    kind: s.phone,
    before: "People only found out how busy a bar was once they got there.",
    after: "I made the live map the home screen. It’s dark because it gets used at night.",
  },
  {
    id: "novance-ai",
    name: "Novance AI",
    image: "novance",
    size: [585, 1266],
    tone: s.mint,
    kind: s.phone,
    before: "Dense charts made people work hard to understand their own money.",
    after: "I put one number first. Everything else sits in cards underneath it.",
  },
];

const more = [
  { id: "happihosts", name: "Happihosts", type: "Invitations and RSVPs", image: "happihosts-library.png", color: "#E9B9A6" },
  { id: "bombay-spices", name: "Bombay Spices", type: "Loyalty dashboard", image: "bombay-analytics.png", color: "#FF8A4C" },
  { id: "snackstop-erp", name: "SnackStop", type: "Franchise dashboard", image: "snackstop/sales.png", color: "#8FBBFF" },
  { id: "fama-agriculture", name: "FAMA", type: "Farming website", image: "fama-cover.png", color: "#2F6B3A" },
];

export default function Concept() {
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<"top" | "hidden" | "shown">("top");

  // The menu steps aside while you read on, and returns when you scroll back.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 40) setMenu("top");
      else if (Math.abs(y - last) < 6) return;
      else setMenu(y > last ? "hidden" : "shown");
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        "[data-word]",
        { opacity: 0.22 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: `.${s.statement}`, start: "top 35%", end: "bottom bottom", scrub: true },
        },
      );
    });

    // The hero closes down to a small picture while the name runs behind it.
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", narrow: "(max-width: 860px)" },
      ({ conditions }) => {
        if (!conditions?.motion) return;
        const small = conditions.narrow;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: `.${s.hero}`, start: "top top", end: "bottom bottom", scrub: true },
          })
          .fromTo(
            `.${s.frame}`,
            { clipPath: "inset(0% 0% 0% 0% round 0px)" },
            {
              clipPath: small ? "inset(22% 17% 38% 17% round 6px)" : "inset(19% 34% 33% 34% round 6px)",
              duration: 1,
              ease: "power1.inOut",
            },
            0,
          )
          .fromTo(`.${s.hero} .${s.view}`, { scale: 1 }, { scale: small ? 0.72 : 0.66, duration: 1, ease: "power1.inOut" }, 0)
          .to(`.${s.front}`, { autoAlpha: 0, duration: 0.2 }, 0)
          .fromTo("[data-row]", { xPercent: (i: number) => (i ? -42 : -4) }, { xPercent: (i: number) => (i ? -12 : -34), duration: 1.25 }, 0);
      },
    );

    // Each chapter settles back as the next one slides over it.
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 861px)", () => {
      gsap.utils.toArray<HTMLElement>(`.${s.chapter}`).forEach((el, i, all) => {
        const next = all[i + 1];
        if (!next) return;
        gsap.to(el.firstElementChild, {
          scale: 0.92,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={s.page}>
      <header className={s.header} data-state={menu}>
        <a href="#top" className={s.logo}>
          Nivrutti <br />
          Dandekar
        </a>
        <div className={s.links}>
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact" className={s.button}>Contact</a>
        </div>
      </header>

      <main>
        <section id="top" className={s.hero}>
          <div className={s.stage}>
            <div className={s.rows} aria-hidden="true">
              <p data-row>{"Nivrutti Dandekar ".repeat(4)}</p>
              <p data-row>{"Product designer ".repeat(4)}</p>
            </div>
            <div className={s.frame}>
              <FluidReveal className={s.view} {...HEAD}>
                <Image
                  src={HEAD.portrait}
                  alt="Nivrutti smiling at the camera in a charcoal double-breasted suit"
                  width={1629}
                  height={1860}
                  preload
                  unoptimized
                  className={s.portrait}
                  data-portrait
                />
              </FluidReveal>
              <div className={s.front}>
                <h1 className={s.pitch}>Product designer making complicated things feel simple.</h1>
                <Link href="/projects/cranial-space" className={s.pick}>
                  <Image src={`${IMG}/cranial.webp`} alt="" width={1440} height={1024} sizes="240px" />
                  <span>See Cranial Space</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={s.statement}>
          <p className={s.statementText}>
            {statement.split(" ").map((word, i) => (
              <span key={i} data-word>
                {word}{" "}
              </span>
            ))}
          </p>
        </section>

        <div id="work">
          {chapters.map((c) => (
            <section key={c.id} className={`${s.chapter} ${c.tone}`}>
              <div className={`${s.chapterInner} ${c.kind}`}>
                <div className={s.copy}>
                  <h2 className={s.title}>{c.name}</h2>
                  <p className={s.before}>{c.before}</p>
                  <p className={s.after}>{c.after}</p>
                  <Link href={`/projects/${c.id}`} className={s.more}>
                    Read the case study
                  </Link>
                </div>
                <div className={s.screen}>
                  <Image
                    src={`${IMG}/${c.image}.webp`}
                    alt={`${c.name} main screen`}
                    width={c.size[0]}
                    height={c.size[1]}
                    sizes="(max-width: 860px) 100vw, 60vw"
                  />
                </div>
              </div>
            </section>
          ))}
        </div>

        <section className={s.index}>
          <h2 className={s.title}>More work</h2>
          <div className={s.grid}>
            {more.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className={s.card}>
                <span className={s.field} style={{ background: p.color }}>
                  <Image
                    src={`${WORK}/${p.image}`}
                    alt=""
                    width={1400}
                    height={900}
                    sizes="(max-width: 860px) 90vw, 70vw"
                  />
                </span>
                <span className={s.caption}>
                  <strong>{p.name}</strong>
                  <span>{p.type}</span>
                </span>
              </Link>
            ))}
          </div>
          <Link href="/projects" className={s.more}>
            See all 11 projects
          </Link>
        </section>

        <section id="about" className={s.about}>
          <h2 className={s.aboutText}>
            Buildings taught me structure. Formula One taught me speed. People teach me the rest.
          </h2>
          <div className={s.aboutCols}>
            <p>
              I like modern architecture because a good building tells you where to go without a sign. I
              want software to do the same.
            </p>
            <p>
              I like Formula One because races are won by finding the small thing that slows you down. I
              look for it in every flow.
            </p>
            <p>
              I do research, wireframes, prototypes and design systems, mostly in Figma. Then I watch
              someone use it, and start again.
            </p>
          </div>
        </section>

        {/* The hero in reverse: helmet on, and the pointer takes it off. */}
        <section id="contact" className={s.contact}>
          <FluidReveal className={s.view} {...HEAD} reverse>
            <div className={s.portrait} data-portrait>
              <Image src={HEAD.portrait} alt="" width={1629} height={1860} unoptimized />
              <Image src={HEAD.helmet} alt="" width={1629} height={1860} unoptimized />
            </div>
          </FluidReveal>
          <div className={s.contactCopy}>
            <h2 className={s.contactTitle}>Let’s build yours.</h2>
            <a href="mailto:nivrutti.dandekar@gmail.com">nivrutti.dandekar@gmail.com</a>
            <a href="https://www.linkedin.com/in/nivrutti-dandekar-71638768/">LinkedIn</a>
          </div>
        </section>
      </main>
    </div>
  );
}
