"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Search } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Header({ onOpenMobile }: { onOpenMobile: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (term) router.push(`/news?q=${encodeURIComponent(term)}`);
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-canvas/80 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onOpenMobile}
        className="grid size-10 place-items-center rounded-lg border border-line text-muted lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      <form onSubmit={submit} role="search" className="relative max-w-xl flex-1">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search space news"
          aria-label="Search space news"
          className="h-10 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-sm placeholder:text-muted"
        />
      </form>

      <div className="ml-auto"><ThemeToggle /></div>
    </header>
  );
}
