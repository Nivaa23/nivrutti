"use client";

import { useState } from "react";
import s from "./Toolkit.module.css";

const cards = [
  {
    title: "Core skills",
    note: "Design and strategy",
    items: [
      "UI/UX Design",
      "User Research & Usability",
      "Wireframing & Prototyping",
      "Interaction Architecture",
      "Design Systems & Visuals",
      "Responsive & Mobile-First",
    ],
  },
  {
    title: "Tools and software",
    note: "My daily drivers",
    items: ["Figma", "Illustrator", "Photoshop", "Notion", "Antigravity", "Gemini / GPT", "Lovable"],
  },
  {
    title: "Strengths",
    note: "Beyond the pixels",
    items: [
      "Human-Centered Thinking",
      "Accessibility (WCAG AA)",
      "Motion & Micro-Interactions",
      "Rapid Prototyping & Iteration",
    ],
  },
];

/** Three cards held like a hand. Pointing at them, or the button, deals them out. */
export default function Toolkit() {
  const [dealt, setDealt] = useState(false);

  return (
    <section id="skills" className={s.toolkit}>
      <div className={s.head}>
        <h2>Creative toolkit and mastery</h2>
        <div>
          <p>What I do, what I do it with, and how I think while I’m doing it.</p>
          <button type="button" aria-pressed={dealt} aria-controls="deck" onClick={() => setDealt((v) => !v)}>
            {dealt ? "Gather the cards" : "Deal the cards"}
          </button>
        </div>
      </div>
      <div id="deck" className={s.deck} data-dealt={dealt}>
        {cards.map((card) => (
          <article key={card.title} className={s.card}>
            <h3>{card.title}</h3>
            <p>{card.note}</p>
            <ul>
              {card.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
