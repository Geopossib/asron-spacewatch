"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight, Orbit, X } from "lucide-react";
import { NAV } from "@/lib/nav";

interface Props {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

export default function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: Props) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={onCloseMobile} aria-hidden />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-line bg-card transition-[width,transform] duration-200
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
          w-64 ${collapsed ? "lg:w-[76px]" : "lg:w-64"}`}
        aria-label="Primary"
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Link href="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
            <Orbit className="shrink-0 text-cyan-glow" size={26} />
            {!collapsed && (
              <span className="font-display text-lg font-semibold tracking-tight">
                ASRON <span className="text-muted font-normal">SpaceWatch</span>
              </span>
            )}
          </Link>
          <button onClick={onCloseMobile} className="lg:hidden text-muted" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav data-lenis-prevent className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onCloseMobile}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
                  ${active
                    ? "bg-indigo-glow/15 text-cyan-glow"
                    : "text-muted hover:bg-line/60 hover:text-fg"}`}
              >
                <Icon size={20} className="shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={onToggleCollapse}
          className="m-3 hidden items-center justify-center gap-2 rounded-lg border border-line py-2 text-xs text-muted hover:text-fg lg:flex"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /> Collapse</>}
        </button>
      </aside>
    </>
  );
}
