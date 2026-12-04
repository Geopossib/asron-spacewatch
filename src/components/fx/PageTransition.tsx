"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/** Wraps internal navigation in the browser View Transitions API. Unsupported browsers navigate normally. */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const done = useRef<(() => void) | null>(null);

  useEffect(() => { done.current?.(); done.current = null; }, [pathname]);

  useEffect(() => {
    const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => unknown };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest("a");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return; // filters and same-page links navigate normally
      e.preventDefault();
      doc.startViewTransition!(() => new Promise<void>((res) => { done.current = res; router.push(u.pathname + u.search + u.hash); setTimeout(res, 1200); }));
    };
    document.addEventListener("click", click, true); // capture, so it runs before Next's own link handler
    return () => document.removeEventListener("click", click, true);
  }, [router]);
  return null;
}
