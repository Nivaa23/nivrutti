"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import FluidReveal from "@/components/FluidReveal";
import { setMotion, useMotion } from "@/lib/motion";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import Toolkit from "@/components/Toolkit";
import { profile } from "@/lib/profile";
import s from "./Home.module.css";

const IMG = "/assets/images/concept";
const WORK = "/assets/images/projects";
const HEAD = {
  portrait: `${IMG}/portrait-clean.webp`,
  helmet: `${IMG}/helmet-fitted.webp`,
  mesh: `${IMG}/helmet-mesh.webp`,
};

const statement =
  "Anyone can see a screen. I care about what holds it up: the order, the spacing, the question you never had to ask.";

const stories = [
  {
    title: "The journey",
    text: "My journey into UI/UX design began with a deep curiosity about how people interact with digital products. I’m passionate about designing experiences that feel intuitive, meaningful and effortless for users.",
  },
  {
    title: "The craft",
    text: "Currently pursuing my Bachelor’s degree, I complement my academic learning with hands-on project experience, focusing on solving real problems through thoughtful, user-centered design. I enjoy balancing aesthetics with functionality to create interfaces that are both engaging and highly usable.",
  },
  {
    title: "The inspiration",
    text: "Outside of design, I draw inspiration from modern architecture, travel and Formula One. They shape the way I think about structure, precision and experience.",
  },
];

const chapters = [
  {
    id: "cranial-space",
    name: "Cranial Space",
    image: `${WORK}/cranial/dashboard.webp`,
    size: [2000, 1333],
    tone: s.sky,
    kind: s.wide,
    before: "Designers were getting random, subjective feedback from social media.",
    after: "I gave critique a structure: a score, a thread, and a report you can put in your portfolio.",
  },
  {
    id: "hotspot-mobile",
    name: "HotSpot",
    image: `${IMG}/hotspot.webp`,
    size: [585, 1266],
    tone: s.ink,
    kind: s.phone,
    before: "People only found out how busy a bar was once they got there.",
    after: "I made the live map the home screen. It’s dark because it gets used at night.",
  },
  {
    id: "novance-ai",
    name: "Novance AI",
    image: `${IMG}/novance.webp`,
    size: [585, 1266],
    tone: s.mint,
    kind: s.phone,
    before: "Dense charts made people work hard to understand their own money.",
    after: "I put one number first. Everything else sits in cards underneath it.",
  },
];

const more = [
  { id: "happihosts", name: "Happihosts", type: "Invitations and RSVPs", image: "happihosts/library.webp", color: "#E9B9A6" },
  { id: "bombay-spices", name: "Bombay Spices", type: "Loyalty dashboard", image: "bombay/analytics.webp", color: "#FF8A4C" },
  { id: "snackstop-erp", name: "SnackStop", type: "Franchise dashboard", image: "snackstop/sales.webp", color: "#8FBBFF" },
  { id: "fama-agriculture", name: "FAMA", type: "Farming website", image: "fama/hero.webp", color: "#2F6B3A" },
];

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const motion = useMotion();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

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

    // The photo opens up, and the roles line up, as they arrive.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        `.${s.photo} > div`,
        { clipPath: "inset(18% 14% 18% 14% round 6px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 6px)",
          ease: "none",
          scrollTrigger: { trigger: `.${s.photo}`, start: "top 95%", end: "top 25%", scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>("[data-role]").forEach((el, i) => {
        gsap.fromTo(
          el,
          { x: () => window.innerWidth * (0.1 + (i % 3) * 0.08) },
          { x: 0, ease: "power1.out", scrollTrigger: { trigger: el.parentElement, start: () => `top+=${el.offsetTop - el.parentElement!.offsetTop} bottom`, end: "+=55%", scrub: true } },
        );
      });
    });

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
      <Navigation />

      <main>
        <section id="top" className={s.hero}>
          <div className={s.stage}>
            <div className={s.rows} aria-hidden="true">
              <p data-row>{`${profile.name} `.repeat(4)}</p>
              <p data-row>{`${profile.roles.join("  ")}  `}</p>
            </div>
            <div className={s.frame}>
              <FluidReveal className={s.view} {...HEAD}>
                <Image
                  src={HEAD.portrait}
                  alt="Nivrutti smiling at the camera in a black T-shirt"
                  width={1629}
                  height={1860}
                  preload
                  unoptimized
                  className={s.portrait}
                  data-portrait
                />
              </FluidReveal>
              <div className={s.front}>
                <h1 className={s.pitch}>Product Designer making complicated things feel simple.</h1>
                <button
                  type="button"
                  role="switch"
                  aria-checked={motion}
                  className={s.motion}
                  onClick={() => setMotion(!motion)}
                >
                  Motion
                </button>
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

        <section id="about" className={s.about}>
          <div className={s.aboutTop}>
            <div>
              <h2 className={s.aboutTitle}>Designing with purpose and empathy</h2>
              <div className={s.stories}>
                {stories.map((story) => (
                  <div key={story.title}>
                    <h3>{story.title}</h3>
                    <p>{story.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <figure className={s.photo}>
              <div>
                <Image
                  src="/assets/images/profile.jpg"
                  alt="Nivrutti on a sofa in a maroon kurta, resting their head on one hand and smiling"
                  width={768}
                  height={1024}
                  sizes="(max-width: 860px) 100vw, 38vw"
                />
              </div>
              <figcaption>Open to opportunities</figcaption>
            </figure>
          </div>
          <div className={s.roles}>
            <h3>What I work as</h3>
            <ul>
              {profile.roles.map((role) => (
                <li key={role} data-role>
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Toolkit />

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
                    src={c.image}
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

        {/* The hero in reverse: helmet on, and the pointer takes it off. */}
        <section id="contact" className={s.contact}>
          <FluidReveal className={s.view} {...HEAD} reverse>
            <div className={s.portrait} data-portrait>
              <Image src={HEAD.portrait} alt="" width={1629} height={1860} unoptimized />
              <Image src={HEAD.helmet} alt="" width={1629} height={1860} unoptimized />
            </div>
          </FluidReveal>
          <div className={s.contactCopy}>
            <h2 className={s.contactTitle}>Let’s create something amazing together</h2>
            <p>
              I’m currently available for freelance projects and open to discussing new opportunities. Get in
              touch if you want to collaborate.
            </p>
            <div className={s.actions}>
              <a href={`mailto:${profile.email}`} className={s.button}>
                Say hello
              </a>
              <button type="button" onClick={copyEmail} className={s.copyButton}>
                <span aria-live="polite">{copied ? "Email copied" : "Copy my email"}</span>
              </button>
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
