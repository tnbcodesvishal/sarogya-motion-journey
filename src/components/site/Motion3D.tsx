import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Stage = lazy(() => import("./Scene3D"));

/** Decorative three.js layer. Loads in the browser only, pauses off-screen, and is skipped for reduced motion. */
export function Motion3D({ kind, className }: { kind: "snow" | "terrain"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    setEnabled(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const io = new IntersectionObserver((entries) => setActive(entries[0]?.isIntersecting ?? true));
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  return (
    <div ref={ref} aria-hidden="true" data-motion3d={kind} className={`pointer-events-none absolute inset-0 ${className ?? ""}`}>
      {enabled ? (
        <Suspense fallback={null}>
          <Stage kind={kind} active={active} />
        </Suspense>
      ) : null}
    </div>
  );
}
