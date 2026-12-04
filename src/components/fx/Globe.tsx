"use client";
import { useEffect, useRef, useState } from "react";
import createGlobe, { type Arc, type Marker } from "cobe";

type LL = [number, number]; // [latitude, longitude]
type Rgb = [number, number, number];
interface Iss { latitude: number; longitude: number; altitude: number; velocity: number }

const AFRICAN_AGENCIES: LL[] = [[9.07, 7.49], [-25.75, 28.19], [30.04, 31.24], [-1.29, 36.82], [36.75, 3.06]];
const LAUNCH_SITES: LL[] = [[28.4, -80.6], [5.24, -52.77], [45.9, 63.3], [34.7, -120.6], [-39.26, 177.86], [40.96, 100.29], [13.72, 80.23]];
const AMBER: Rgb = [1, 0.75, 0.3];

// Stylised path: NOT a real flight path. Drawn east of the pad and bent toward the equator.
const downrange = ([lat, lng]: LL): LL => [lat * 0.6, lng + 35];

function markers(iss: Iss | null, pads: LL[]): Marker[] {
  return [
    ...LAUNCH_SITES.map((location) => ({ location, size: 0.04 })),
    ...pads.map((location) => ({ location, size: 0.07, color: AMBER })),
    ...AFRICAN_AGENCIES.map((location) => ({ location, size: 0.09 })),
    ...(iss ? [{ location: [iss.latitude, iss.longitude] as LL, size: 0.1, color: [1, 1, 1] as Rgb }] : []),
  ];
}

export default function Globe({ className = "", pads = [] }: { className?: string; pads?: LL[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const issRef = useRef<Iss | null>(null);
  const [iss, setIss] = useState<Iss | null>(null);
  const padsKey = JSON.stringify(pads);

  // Live ISS position from a free, keyless API. Failures are ignored.
  useEffect(() => {
    let on = true;
    const poll = async () => {
      try {
        const r = await fetch("https://api.wheretheiss.at/v1/satellites/25544");
        if (r.ok && on) { const d = (await r.json()) as Iss; issRef.current = d; setIss(d); }
      } catch {}
    };
    poll();
    const t = setInterval(poll, 8000);
    return () => { on = false; clearInterval(t); };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || (navigator.hardwareConcurrency ?? 4) <= 2) return; // skip WebGL on low-end devices
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = JSON.parse(padsKey) as LL[];
    const size = canvas.offsetWidth;
    let phi = 4.3; // starts facing Africa
    const arcs: Arc[] = p.map((from) => ({ from, to: downrange(from) }));
    const globe = createGlobe(canvas, {
      devicePixelRatio: 2, width: size * 2, height: size * 2, phi, theta: 0.25,
      dark: 1, diffuse: 1.2, mapSamples: 12000, mapBrightness: 6,
      baseColor: [0.1, 0.14, 0.3], markerColor: [0.13, 0.83, 0.93], glowColor: [0.2, 0.3, 0.7],
      markers: markers(null, p), arcs, arcColor: [0.13, 0.83, 0.93], arcWidth: 0.6, arcHeight: 0.35,
    });
    let raf = 0, seen: Iss | null = null;
    const loop = () => {
      if (!reduce) phi += 0.0035;
      const i = issRef.current;
      globe.update(i !== seen ? { phi, markers: markers(i, p) } : { phi });
      seen = i;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); globe.destroy(); };
  }, [padsKey]);

  return (
    <>
      <canvas ref={ref} className={className} style={{ aspectRatio: "1" }} aria-hidden />
      {iss && (
        <div className="glass absolute bottom-4 right-4 z-10 hidden px-3 py-2 text-xs sm:block" role="status">
          <p className="font-medium text-cyan-glow">ISS live</p>
          <p className="text-muted">{iss.latitude.toFixed(1)}°, {iss.longitude.toFixed(1)}°, {Math.round(iss.altitude)} km, {Math.round(iss.velocity).toLocaleString()} km/h</p>
          <p className="mt-1 text-muted">Arcs are illustrative launch paths</p>
        </div>
      )}
    </>
  );
}
