import Image from "next/image";
import type { Screen, Work } from "@/data/work";
import s from "./Screens.module.css";

/** Screens on the project's own colour: one browser screen, or up to three phones. */
export default function Screens({
  work,
  screens,
  wide = false,
  preload = false,
  describe = false,
  className = "",
}: {
  work: Work;
  screens: Screen[];
  /** Full-width, so the field is shallower. */
  wide?: boolean;
  preload?: boolean;
  /** Give the images alt text. Leave off inside links that already name the project. */
  describe?: boolean;
  className?: string;
}) {
  const phones = work.device === "phone";
  return (
    <span
      className={`${s.field} ${phones ? s.phones : s.browser} ${wide ? s.wide : ""} ${className}`}
      style={{ background: work.color }}
    >
      {screens.map((screen, i) => (
        <span key={screen.src} className={s.screen} data-long={screen.long}>
          <Image
            src={screen.src}
            alt={describe ? `${work.name}: ${screen.label}` : ""}
            fill
            preload={preload && i === 0}
            sizes={phones ? "(max-width: 860px) 32vw, 22vw" : "(max-width: 860px) 92vw, 86vw"}
          />
        </span>
      ))}
    </span>
  );
}
