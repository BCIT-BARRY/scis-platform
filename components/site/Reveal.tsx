"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

// Above the fold (`appear`) plays a CSS animation on mount. Everything else
// reveals once when its first pixel crosses the viewport bottom edge.
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
  appear,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li";
  appear?: boolean | "fade";
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (appear || !el) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(frame);
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShown(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [appear]);

  const mode = appear
    ? appear === "fade"
      ? "appear appear-fade"
      : "appear"
    : "reveal";
  const Component = Tag as "div";
  return (
    <Component
      ref={ref as never}
      className={`${mode} ${className}`}
      data-shown={shown ? "true" : undefined}
      onFocusCapture={() => setShown(true)}
      style={{ "--delay": `${delay}s` } as CSSProperties}
    >
      {children}
    </Component>
  );
}
