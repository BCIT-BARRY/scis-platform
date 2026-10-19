"use client";

import { useEffect, useId, useRef, useState } from "react";

function Answer({
  id,
  labelledBy,
  children,
}: {
  id: string;
  labelledBy: string;
  children: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  return (
    <div id={id} role="region" aria-labelledby={labelledBy} className="faq-a">
      <div>
        <p ref={ref} data-in={seen ? "true" : undefined}>
          {children}
        </p>
      </div>
    </div>
  );
}

// Non exclusive accordion; the first item starts open.
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const base = useId();
  const [open, setOpen] = useState<Set<number>>(new Set([0]));

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  return (
    <div className="faq">
      {items.map((item, index) => {
        const isOpen = open.has(index);
        const buttonId = `${base}-q${index}`;
        const panelId = `${base}-a${index}`;
        return (
          <div key={item.q} className="faq-item" data-open={isOpen}>
            <h3 className="faq-q">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
              >
                <span className="faq-text">{item.q}</span>
                <span className="faq-icon" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
            </h3>
            <Answer id={panelId} labelledBy={buttonId}>
              {item.a}
            </Answer>
          </div>
        );
      })}
    </div>
  );
}
