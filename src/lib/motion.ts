import { useSyncExternalStore } from "react";

/** Whether the portraits move. Follows the system setting until the visitor uses the switch. */
const KEY = "motion";
const QUERY = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();
let chosen: boolean | null | undefined;

function read() {
  if (chosen === undefined) {
    chosen = null;
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) chosen = saved === "on";
    } catch {} // Storage can be blocked. The choice then lasts for this visit.
  }
  return chosen ?? !window.matchMedia(QUERY).matches;
}

function subscribe(listener: () => void) {
  const media = window.matchMedia(QUERY);
  listeners.add(listener);
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}

export function setMotion(on: boolean) {
  chosen = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  listeners.forEach((listener) => listener());
}

export const readMotion = read;
export const onMotionChange = subscribe;
export const useMotion = () => useSyncExternalStore(subscribe, read, () => true);
