"use client";
import { useEffect, useState } from "react";

export default function Countdown({ to, big = false }: { to: string; big?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return <div className={big ? "h-[76px]" : "h-[52px]"} />;
  const s = Math.max(0, Math.floor((new Date(to).getTime() - now) / 1000));
  const parts = [["days", Math.floor(s / 86400)], ["hrs", Math.floor((s % 86400) / 3600)], ["min", Math.floor((s % 3600) / 60)], ["sec", s % 60]] as const;
  return (
    <div className="flex gap-2" role="timer" aria-label="Time to launch">
      {parts.map(([u, v]) => (
        <div key={u} className={`rounded-lg border border-line bg-canvas/60 text-center ${big ? "min-w-[4.25rem] px-3 py-2" : "min-w-12 px-2 py-1"}`}>
          <div key={v} className={`flip font-display font-semibold tabular-nums text-cyan-glow ${big ? "text-3xl" : "text-lg"}`}>{String(v).padStart(2, "0")}</div>
          <div className="text-[10px] text-muted">{u}</div>
        </div>
      ))}
    </div>
  );
}
