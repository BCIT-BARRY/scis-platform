"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { TICKER } from "@/lib/content";
import styles from "./home.module.css";

const SEPARATOR = "   ·   ";
const SECONDS_PER_LOOP = 120;
const RIBBON_PADDING = 10;
const SAMPLES = 200;
const DOUBLE = {
  size: 22,
  weight: 500,
  spacing: 1,
  periods: 2,
  amplitude: 0.28,
};
const SINGLE = {
  size: 16,
  weight: 400,
  spacing: 0,
  periods: 1,
  amplitude: 0.36,
};

export function Ticker() {
  const rawId = useId();
  const id = rawId.replace(/\W/g, "");
  const boxRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<SVGTextElement>(null);
  const pathRef = useRef<SVGTextPathElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [single, setSingle] = useState(false);
  const [textLength, setTextLength] = useState(800);
  const [inView, setInView] = useState(false);

  const preset = single ? SINGLE : DOUBLE;
  const unit = useMemo(() => {
    const text = TICKER.join(" | ").replace(
      /(^|\s)(\p{L})/gu,
      (_, space: string, letter: string) => space + letter.toUpperCase(),
    );
    return text + SEPARATOR;
  }, []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setBox({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(el);
    const view = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    view.observe(el);
    const query = window.matchMedia("(max-width: 809.98px)");
    const onQuery = () => setSingle(query.matches);
    onQuery();
    query.addEventListener("change", onQuery);
    return () => {
      observer.disconnect();
      view.disconnect();
      query.removeEventListener("change", onQuery);
    };
  }, []);

  const { w, h } = box;
  const ribbon = preset.size * 0.96 + RIBBON_PADDING * 2;
  const edge = Math.min(220, Math.max(6, preset.size * 0.9 + ribbon / 2));
  const amplitude = Math.max(1, h - edge * 2) * preset.amplitude;
  const maskWidth = ribbon + preset.size * 2.6;

  const points = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const x = w * 0.02 + w * 0.96 * t;
      const y = h / 2 + Math.sin(t * Math.PI * 2 * preset.periods) * amplitude;
      out.push([+x.toFixed(1), +y.toFixed(1)]);
    }
    return out;
  }, [w, h, preset.periods, amplitude]);

  const base = "M " + points.map(([x, y]) => `${x},${y}`).join(" L ");
  const first = points[0];
  const last = points[points.length - 1];
  const extended = first
    ? `M ${(first[0] - textLength).toFixed(2)} ${first[1]} L ${first[0]} ${first[1]} ` +
      base.replace(/^M\s*[-\d.]+,[-\d.]+\s*/, "") +
      ` L ${(last[0] + textLength).toFixed(2)} ${last[1]}`
    : "";

  const pathLength = useMemo(
    () =>
      points.reduce(
        (sum, p, i) =>
          i
            ? sum + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1])
            : 0,
        0,
      ),
    [points],
  );
  const repeats = Math.max(
    15,
    Math.ceil((pathLength + textLength * 8) / textLength) + 6,
  );

  useEffect(() => {
    const node = measureRef.current;
    if (!node || !w) return;
    const measure = () => {
      const length = node.getComputedTextLength();
      if (length > 0) setTextLength(length);
    };
    document.fonts?.ready.then(() => requestAnimationFrame(measure));
  }, [w, preset, unit]);

  useEffect(() => {
    const node = pathRef.current;
    if (!node) return;
    node.setAttribute("startOffset", "0");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!inView || reduced.matches) return;
    const perTick = textLength / (SECONDS_PER_LOOP * 60);
    let offset = 0;
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      if (now - previous >= 16) {
        previous = now;
        offset = (offset - perTick + textLength) % textLength;
        node.setAttribute("startOffset", offset.toFixed(2));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, textLength, w]);

  const font = {
    fontFamily: "var(--font-display)",
    fontSize: `${preset.size}px`,
    fontWeight: preset.weight,
    letterSpacing: `${preset.spacing}px`,
  };

  return (
    <div ref={boxRef} className={styles.tickerBox}>
      {w > 0 && (
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          aria-hidden="true"
          style={{ display: "block", overflow: "visible" }}
        >
          <defs>
            <path id={`${id}-text`} d={extended || base} />
            <mask id={`${id}-mask`} maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width={w} height={h} fill="black" />
              <path
                d={base}
                fill="none"
                stroke="white"
                strokeWidth={maskWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </mask>
          </defs>
          <text
            ref={measureRef}
            x="0"
            y="-9999"
            style={{ ...font, visibility: "hidden" }}
          >
            {unit}
          </text>
          <path
            d={base}
            fill="none"
            stroke="var(--pine)"
            strokeWidth={ribbon}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            dy={preset.size * 0.23}
            style={font}
            fill="var(--paper)"
            mask={`url(#${id}-mask)`}
          >
            <textPath
              ref={pathRef}
              href={`#${id}-text`}
              startOffset="0"
              method="align"
              spacing="auto"
            >
              {unit.repeat(repeats)}
            </textPath>
          </text>
        </svg>
      )}
    </div>
  );
}
