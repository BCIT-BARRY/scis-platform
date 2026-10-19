"use client";

import { useEffect } from "react";
import { BLOCK_SELECTOR, GRIDS } from "@/lib/motion";

const HERO_DELAYS = [0.2, 0.35, 0.5, 0.65, 0.8, 0.9];

function delayFor(el: Element) {
  const parent = el.parentElement;
  if (!parent) return 0.2;
  const index = [...parent.children]
    .filter((child) => child.matches(BLOCK_SELECTOR))
    .indexOf(el);
  if (el.closest(".page-hero")) return HERO_DELAYS[Math.min(index, 5)];
  const base = parent.matches(GRIDS) ? 0.3 : 0.2;
  return Math.min(base + 0.1 * index, 0.9);
}

// Gives every route in main the same entry motion: blocks fade and rise 30px
// once, 0.4s, staggered by position, when their first pixel enters the viewport.
export function PageMotion() {
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const show = (el: Element) => {
      (el as HTMLElement).dataset.shown = "true";
    };
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        show(entry.target);
        io.unobserve(entry.target);
      }
    });
    const seen = new WeakSet<Element>();
    const prepare = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      (el as HTMLElement).style.setProperty("--delay", `${delayFor(el)}s`);
      io.observe(el);
    };
    const scan = (root: Element) => {
      if (root.matches(BLOCK_SELECTOR)) prepare(root);
      root.querySelectorAll(BLOCK_SELECTOR).forEach(prepare);
    };

    scan(main);
    const mutations = new MutationObserver((records) => {
      for (const record of records)
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) scan(node);
        });
    });
    mutations.observe(main, { childList: true, subtree: true });

    const onFocus = (event: FocusEvent) => {
      const block = (event.target as Element).closest(BLOCK_SELECTOR);
      if (block) show(block);
    };
    main.addEventListener("focusin", onFocus);
    return () => {
      io.disconnect();
      mutations.disconnect();
      main.removeEventListener("focusin", onFocus);
    };
  }, []);

  return null;
}
