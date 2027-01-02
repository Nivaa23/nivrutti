import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import ContactBand from "@/components/ContactBand";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import Screens from "@/components/Screens";
import type { Project, ProjectSection } from "@/data/projects";
import type { Screen, Work } from "@/data/work";
import s from "./CaseStudy.module.css";

/** Short goals are set large, "**Term:** text" items become a grid, the rest is a list. */
function Items({ items }: { items: string[] }) {
  const terms = items.map((item) => item.match(/^\*\*(.+?):?\*\*\s*(.+)$/));
  if (terms.every((term) => term !== null)) {
    return (
      <dl className={s.terms}>
        {terms.map((term) => (
          <div key={term[1]}>
            <dt>{term[1]}</dt>
            <dd>{term[2]}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <ul className={items.every((item) => item.length < 34) ? s.goals : s.points}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Phones stand middle, left, right, so name them as they are seen. */
function captionFor(screens: Screen[]) {
  const [middle, left, right] = screens;
  return (right ? [left, middle, right] : screens).map((screen) => screen.label).join(", ");
}

function TextSection({ section }: { section: ProjectSection }) {
  const long = (section.content?.length ?? 0) > 240;
  return (
    <section className={`${s.text} ${s.block}`}>
      <h2>{section.title}</h2>
      <div>
        {section.content && <p className={long ? s.leadLong : s.lead}>{section.content}</p>}
        {section.items && <Items items={section.items} />}
      </div>
    </section>
  );
}

function Gallery({ work, screens }: { work: Work; screens: Screen[] }) {
  if (work.device === "phone") {
    return (
      <div className={s.shelf} style={{ background: work.color }}>
        {screens.map((screen) => (
          <figure key={screen.src}>
            <div>
              <Image src={screen.src} alt={`${work.name}: ${screen.label}`} fill sizes="(max-width: 860px) 40vw, 21vw" />
            </div>
            <figcaption>{screen.label}</figcaption>
          </figure>
        ))}
      </div>
    );
  }
  const odd = screens.length % 2 === 1;
  return (
    <div className={s.gallery} data-odd={odd}>
      {screens.map((screen, i) => (
        <figure key={screen.src}>
          <Screens work={work} screens={[screen]} wide={odd && i === 0} describe />
          <figcaption>{screen.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function CaseStudy({ project, work, next }: { project: Project; work: Work; next: Work }) {
  const facts = [
    ["Role", project.role],
    ["Type", project.projectType],
    ["Duration", project.duration],
    ["Tools", project.tools.join(", ")],
  ];

  return (
    <div className={s.page} style={{ "--tone": work.color } as CSSProperties}>
      <Navigation onDark={work.dark} />

      <main>
        <header className={s.hero} data-dark={work.dark}>
          <Link href="/projects" className={s.link}>
            All Projects
          </Link>
          <h1>{work.name}</h1>
          <div className={s.intro}>
            <div>
              <p className={s.tagline}>{project.tagline}</p>
              {work.liveUrl && (
                <a href={work.liveUrl} target="_blank" rel="noopener noreferrer" className={s.link}>
                  Visit the live site
                </a>
              )}
            </div>
            <dl className={s.facts}>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Screens work={work} screens={work.cover} wide preload describe className={s.cover} />
        </header>

        {project.sections.map((section, i) => (
          <Fragment key={section.title}>
            <TextSection section={section} />
            {section.type === "bento" && <Gallery work={work} screens={work.gallery} />}
            {section.sidebar && (
              <aside className={s.aside} data-dark={work.dark}>
                <h2>{section.sidebar.title}</h2>
                <p>{section.sidebar.text}</p>
              </aside>
            )}
            {i === 1 && work.early.length > 0 && (
              <figure className={s.early}>
                <Screens work={work} screens={work.early} wide describe />
                <figcaption>{captionFor(work.early)}</figcaption>
              </figure>
            )}
          </Fragment>
        ))}

        <Link href={`/projects/${next.id}`} className={s.next} data-dark={next.dark} style={{ background: next.color }}>
          <span className={s.nextText}>
            <span>Next project</span>
            <strong>{next.name}</strong>
          </span>
          <Screens work={next} screens={next.cover} wide className={s.nextScreens} />
        </Link>

        <ContactBand />
      </main>

      <Footer />
    </div>
  );
}
