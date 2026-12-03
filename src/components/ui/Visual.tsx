"use client";
import { useState } from "react";

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Deterministic space scene used when an article or launch has no image. */
export function FallbackArt({ seed }: { seed: string }) {
  const h = hash(seed);
  const hue = 200 + (h % 80);
  const cx = 100 + (h % 200);
  const r = 22 + (h % 16);
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden>
      <defs>
        <linearGradient id={`g${h}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={`hsl(${hue} 70% 16%)`} /><stop offset="1" stopColor="#0b0f19" /></linearGradient>
        <radialGradient id={`p${h}`} cx=".3" cy=".3"><stop offset="0" stopColor={`hsl(${hue} 85% 62%)`} /><stop offset="1" stopColor={`hsl(${hue + 40} 60% 22%)`} /></radialGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#g${h})`} />
      {Array.from({ length: 16 }).map((_, i) => {
        const k = hash(seed + i);
        return <circle key={i} cx={k % 400} cy={(k >> 8) % 220} r={0.6 + (k % 3) * 0.4} fill="#fff" opacity={0.35 + (k % 5) / 10} />;
      })}
      <ellipse cx={cx} cy="112" rx={r + 70} ry="26" fill="none" stroke="#22d3ee" strokeOpacity=".35" transform={`rotate(-18 ${cx} 112)`} />
      <circle cx={cx} cy="112" r={r} fill={`url(#p${h})`} />
    </svg>
  );
}

export function SpaceImage({ src, alt = "", seed, className = "h-full w-full object-cover" }: { src?: string | null; alt?: string; seed: string; className?: string }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <FallbackArt seed={seed} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={className} />;
}

/** Agency logo, or a gradient monogram when none exists or it fails to load. */
export function LogoMark({ src, abbrev, size = "size-11" }: { src?: string | null; abbrev: string; size?: string }) {
  const [bad, setBad] = useState(false);
  const hue = 200 + (hash(abbrev) % 80);
  if (src && !bad) {
    return (
      <span className={`${size} grid shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1.5`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" loading="lazy" onError={() => setBad(true)} className="max-h-full max-w-full object-contain" />
      </span>
    );
  }
  return (
    <span className={`${size} grid shrink-0 place-items-center rounded-xl font-display text-sm font-semibold text-white`} style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${hue + 50} 70% 33%))` }}>
      {abbrev.slice(0, 3)}
    </span>
  );
}
