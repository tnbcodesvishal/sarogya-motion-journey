import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Stage = lazy(() => import("./Scene3D"));

/** Decorative three.js layer. Loads in the browser only, pauses off-screen, and is skipped for reduced motion. */
export function Motion3D({ kind, className }: { kind: "snow" | "terrain"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [idle, setIdle] = useState(false);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);

  // Start only once the page has finished its first work, so loading the 3D code never competes with the first paint or first scroll.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setIdle(true), 300);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !idle) return;
    // Create the scene shortly before it scrolls into view (and keep it); animate only while it is actually visible.
    const nearby = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNear(true);
          nearby.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    const visible = new IntersectionObserver((entries) => setActive(entries[0]?.isIntersecting ?? false));
    nearby.observe(el);
    visible.observe(el);
    return () => {
      nearby.disconnect();
      visible.disconnect();
    };
  }, [idle]);

  return (
    <div ref={ref} aria-hidden="true" data-motion3d={kind} className={`pointer-events-none absolute inset-0 ${className ?? ""}`}>
      {near ? (
        <Suspense fallback={null}>
          <Stage kind={kind} active={active} />
        </Suspense>
      ) : null}
    </div>
  );
}
