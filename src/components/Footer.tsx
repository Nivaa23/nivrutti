"use client";

import { profile } from "@/lib/profile";
import s from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={s.footer}>
      <p className={s.name}>{profile.name}</p>
      <div className={s.row}>
        <p>Available for new projects</p>
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {profile.name}. Crafted with precision and purposeful intent.
        </p>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Back to top
        </button>
      </div>
    </footer>
  );
}
