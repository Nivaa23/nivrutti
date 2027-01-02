import { profile } from "@/lib/profile";
import s from "./ContactBand.module.css";

/** Closes the projects page and every case study. */
export default function ContactBand() {
  return (
    <section id="contact" className={`${s.contact} ${s.band}`}>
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
  );
}
