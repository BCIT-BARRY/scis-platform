"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const PHONE_UA = /iPhone|iPod|Android.+Mobile|Windows Phone|webOS|BlackBerry/i;
const SMOOTHING = 0.172;

// Eased wheel scrolling on desktop pointers, plus a scroll reset on every page change.
export function ScrollManager() {
  const pathname = usePathname();
  const poppedRef = useRef(false);
  const previousPath = useRef(pathname);

  useEffect(() => {
    const onPop = () => {
      poppedRef.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (poppedRef.current || window.location.hash) {
      poppedRef.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (
      window.matchMedia("(max-width: 767px)").matches ||
      PHONE_UA.test(navigator.userAgent)
    )
      return;

    let current = window.scrollY;
    let target = current;
    let frame = 0;
    let last = 0;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const advance = (dt: number) => {
      current += (target - current) * (1 - Math.exp(-SMOOTHING * 60 * dt));
      if (Math.abs(target - current) < 0.35) current = target;
      window.scrollTo({ top: current, behavior: "instant" });
      return current !== target;
    };

    const step = (now: number) => {
      const done = !advance(Math.max(0, (now - last) / 1000));
      last = now;
      frame = done ? 0 : requestAnimationFrame(step);
    };

    const scrollableAncestor = (path: EventTarget[], delta: number) => {
      for (const node of path) {
        if (!(node instanceof HTMLElement)) continue;
        if (node === document.documentElement || node === document.body) break;
        if (node.scrollHeight - node.clientHeight < 1) continue;
        if (!/^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY))
          continue;
        const room = node.scrollHeight - node.clientHeight;
        if (
          (delta > 0 && node.scrollTop < room - 1) ||
          (delta < 0 && node.scrollTop > 1)
        )
          return node;
      }
      return null;
    };

    const onWheel = (event: WheelEvent) => {
      if (reduced.matches || event.ctrlKey || !event.cancelable) return;
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? window.innerHeight
            : 1;
      const delta = event.deltaY * unit;
      if (!delta || scrollableAncestor(event.composedPath(), delta)) return;
      event.preventDefault();
      const idle = !frame;
      if (idle) current = target = window.scrollY;
      target = Math.min(Math.max(target + delta, 0), maxScroll());
      if (idle && advance(1 / 60)) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    // Native scrolling (keys, touch, scrollbar) resyncs the eased position.
    const onScroll = () => {
      // scrollY lags our own scrollTo calls by a frame, so events during the ease are ours
      if (frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      current = target = window.scrollY;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
