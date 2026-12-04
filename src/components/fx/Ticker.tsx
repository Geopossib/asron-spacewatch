import type { Article } from "@/types";

export default function Ticker({ items }: { items: Article[] }) {
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <div className="ticker-wrap glass py-3" aria-label="Latest headlines">
      <div className="ticker">
        {row.map((a, i) => (
          <a key={`${a.id}-${i}`} href={a.url} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-2 pr-10 text-sm hover:text-cyan-glow" aria-hidden={i >= items.length}>
            <i className="size-1.5 rounded-full bg-cyan-glow shadow-[0_0_8px_#22d3ee]" />{a.title}
          </a>
        ))}
      </div>
    </div>
  );
}
