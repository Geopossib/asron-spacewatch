"use client";
import { useEffect } from "react";

/** One document-level listener: cursor glow on every .glass card, plus a gentle 3D tilt on linked cards. */
export default function Spotlight() {
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last: HTMLElement | null = null;
    const flat = (el: HTMLElement | null) => { el?.style.setProperty("--rx", "0deg"); el?.style.setProperty("--ry", "0deg"); };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(".glass");
      if (last && last !== el) flat(last);
      last = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      if (!reduce && el.tagName === "A") {
        el.style.setProperty("--ry", `${(x / r.width - 0.5) * 6}deg`);
        el.style.setProperty("--rx", `${(0.5 - y / r.height) * 6}deg`);
      }
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}
