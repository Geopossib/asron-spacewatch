"use client";
import { useEffect, useRef } from "react";
import createGlobe from "cobe";

// [latitude, longitude]
const AFRICAN_AGENCIES: [number, number][] = [[9.07, 7.49], [-25.75, 28.19], [30.04, 31.24], [-1.29, 36.82], [36.75, 3.06]];
const LAUNCH_SITES: [number, number][] = [[28.4, -80.6], [5.24, -52.77], [45.9, 63.3], [34.7, -120.6], [-39.26, 177.86], [40.96, 100.29], [13.72, 80.23]];

export default function Globe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    // Skip WebGL on low-end devices.
    if (!canvas || (navigator.hardwareConcurrency ?? 4) <= 2) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = canvas.offsetWidth;
    let phi = 4.3; // starts facing Africa
    const globe = createGlobe(canvas, {
      devicePixelRatio: 2, width: size * 2, height: size * 2, phi, theta: 0.25,
      dark: 1, diffuse: 1.2, mapSamples: 12000, mapBrightness: 6,
      baseColor: [0.1, 0.14, 0.3], markerColor: [0.13, 0.83, 0.93], glowColor: [0.2, 0.3, 0.7],
      markers: [...LAUNCH_SITES.map((location) => ({ location, size: 0.04 })), ...AFRICAN_AGENCIES.map((location) => ({ location, size: 0.09 }))],
    });
    let raf = 0;
    const spin = () => { phi += 0.0035; globe.update({ phi }); raf = requestAnimationFrame(spin); };
    if (!reduce) raf = requestAnimationFrame(spin);
    return () => { cancelAnimationFrame(raf); globe.destroy(); };
  }, []);

  return <canvas ref={ref} className={className} style={{ aspectRatio: "1" }} aria-hidden />;
}
