(() => {
  // Honour Do Not Track and Global Privacy Control.
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  const ENDPOINT = "/api/ops";
  const queue = [];
  const t0 = performance.now();
  const store = (s, k, make) => {
    try {
      let v = s.getItem(k);
      if (!v) s.setItem(k, (v = make()));
      return v;
    } catch {
      return make();
    }
  };
  const uuid = () => crypto.randomUUID();
  const visitor_id = store(localStorage, "ops_vid", uuid);
  const tab_id = store(sessionStorage, "ops_tab", uuid);

  const selector = (el) => {
    const parts = [];
    for (
      let n = el;
      n && n.nodeType === 1 && parts.length < 5;
      n = n.parentElement
    ) {
      let p = n.localName;
      if (n.id) {
        parts.unshift(`${p}#${n.id}`);
        break;
      }
      const cls = [...n.classList].slice(0, 2).join(".");
      if (cls) p += `.${cls}`;
      parts.unshift(p);
    }
    return parts.join(" > ").slice(0, 300);
  };
  // Never reads input values. Mark any element data-ops-ignore to skip it and its children.
  const label = (el) =>
    (
      el.getAttribute("data-ops-label") ||
      el.getAttribute("aria-label") ||
      el.innerText ||
      el.alt ||
      el.title ||
      ""
    )
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 120);
  const isField = (el) =>
    el.matches?.("input,textarea,select,[contenteditable]");

  function device() {
    const nav = navigator,
      conn = nav.connection || {};
    return {
      screen: `${screen.width}x${screen.height}`,
      viewport: `${innerWidth}x${innerHeight}`,
      screen_dpr: devicePixelRatio,
      orientation: screen.orientation?.type,
      touch_points: nav.maxTouchPoints,
      cpu_cores: nav.hardwareConcurrency,
      device_memory_gb: nav.deviceMemory,
      platform: nav.userAgentData?.platform || nav.platform,
      ua_mobile: nav.userAgentData?.mobile,
      ua_brands: nav.userAgentData?.brands
        ?.map((b) => `${b.brand};v=${b.version}`)
        .join(", "),
      connection_type: conn.type,
      effective_type: conn.effectiveType,
      downlink_mbps: conn.downlink,
      rtt_ms: conn.rtt,
      save_data: conn.saveData,
      color_scheme: matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light",
      reduced_motion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      cookies_enabled: nav.cookieEnabled,
      online: nav.onLine,
      language: nav.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      gpu: gpu(),
      client: {
        languages: nav.languages,
        color_depth: screen.colorDepth,
        avail: `${screen.availWidth}x${screen.availHeight}`,
        pointer_coarse: matchMedia("(pointer: coarse)").matches,
        hover: matchMedia("(hover: hover)").matches,
        standalone: matchMedia("(display-mode: standalone)").matches,
        tz_offset_min: new Date().getTimezoneOffset(),
        pdf_viewer: nav.pdfViewerEnabled,
        webdriver: nav.webdriver,
        tab_id,
        history_length: history.length,
      },
    };
  }
  function gpu() {
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      return gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    } catch {
      return undefined;
    }
  }
  // Chromium only. Safari and Firefox have no getHighEntropyValues, so iPhone model is inferred in SQL.
  async function highEntropy() {
    try {
      const v = await navigator.userAgentData?.getHighEntropyValues([
        "architecture",
        "bitness",
        "model",
        "platformVersion",
        "fullVersionList",
        "formFactors",
      ]);
      if (!v) return {};
      return {
        device_model: v.model || undefined,
        ua_arch: v.architecture,
        ua_bitness: v.bitness,
        ua_platform_version: v.platformVersion,
        ua_full_version: v.fullVersionList
          ?.map((b) => `${b.brand};v=${b.version}`)
          .join(", "),
        client: { form_factors: v.formFactors },
      };
    } catch {
      return {};
    }
  }

  // Query strings and fragments can carry tokens, so only origin and path leave the browser.
  const bare = (u) => {
    try {
      const x = new URL(u, location.href);
      return x.origin === location.origin ? x.pathname : x.origin + x.pathname;
    } catch {
      return undefined;
    }
  };

  const base = () => ({
    visitor_id,
    page_url: location.pathname,
    page_title: document.title,
    referrer: document.referrer ? bare(document.referrer) : undefined,
  });
  function push(event, extra = {}) {
    queue.push({ event, ...base(), ...extra });
    if (queue.length >= 20) flush();
  }
  function flush() {
    if (!queue.length) return;
    const body = JSON.stringify(queue.splice(0, 50));
    if (
      !navigator.sendBeacon?.(
        ENDPOINT,
        new Blob([body], { type: "application/json" }),
      )
    ) {
      fetch(ENDPOINT, {
        method: "POST",
        body,
        keepalive: true,
        headers: { "content-type": "application/json" },
      }).catch(() => {});
    }
  }

  // Input values are never read. Keystrokes in fields are never recorded.
  addEventListener(
    "click",
    (e) => {
      const el = e.target.closest?.(
        "a,button,input,select,textarea,summary,[role=button],[onclick]",
      );
      if (!el || el.closest("[data-ops-ignore]")) return;
      push("click", {
        ui_event: "click",
        ui_element: selector(el),
        ui_text:
          isField(el) && el.type !== "submit" && el.type !== "button"
            ? el.name || el.id || el.type
            : label(el),
        ui_x: Math.round(e.clientX),
        ui_y: Math.round(e.clientY),
        client: {
          href: el.href ? bare(el.href) : undefined,
          button: e.button,
          modifiers: [
            e.ctrlKey && "ctrl",
            e.shiftKey && "shift",
            e.altKey && "alt",
            e.metaKey && "meta",
          ].filter(Boolean),
        },
      });
    },
    true,
  );
  addEventListener(
    "submit",
    (e) => {
      const f = e.target;
      push("submit", {
        ui_event: "submit",
        ui_element: selector(f),
        ui_text:
          f.getAttribute("aria-label") || f.name || f.id || bare(f.action),
        client: {
          fields: [...f.elements].map((x) => x.name).filter(Boolean),
          method: f.method,
          action: bare(f.action),
        },
      });
    },
    true,
  );
  addEventListener(
    "keydown",
    (e) => {
      if (isField(e.target) && !["Escape", "Enter", "Tab"].includes(e.key))
        return;
      if (
        !e.ctrlKey &&
        !e.metaKey &&
        !["Escape", "Enter", "Tab"].includes(e.key)
      )
        return;
      push("key", {
        ui_event: "keydown",
        ui_key: `${e.ctrlKey ? "Ctrl+" : ""}${e.metaKey ? "Meta+" : ""}${e.shiftKey ? "Shift+" : ""}${e.key}`,
        ui_element: selector(e.target),
      });
    },
    true,
  );
  for (const t of ["copy", "cut", "paste"]) {
    addEventListener(
      t,
      (e) => push(t, { ui_event: t, ui_element: selector(e.target) }),
      true,
    );
  }
  let depth = 0;
  addEventListener(
    "scroll",
    () => {
      const d = Math.round(
        ((scrollY + innerHeight) / document.documentElement.scrollHeight) * 100,
      );
      const m = Math.floor(d / 25) * 25;
      if (m > depth) {
        depth = m;
        push("scroll", { ui_event: "scroll", scroll_depth: m });
      }
    },
    { passive: true },
  );
  addEventListener("online", () => push("network", { online: true }));
  addEventListener("offline", () => push("network", { online: false }));
  addEventListener("orientationchange", () =>
    push("orientation", {
      orientation: screen.orientation?.type,
      viewport: `${innerWidth}x${innerHeight}`,
    }),
  );
  addEventListener("error", (e) =>
    push("js_error", {
      category: "error",
      error_type: "Error",
      error_message: e.message,
      error_stack: e.error?.stack,
      client: { file: e.filename, line: e.lineno, col: e.colno },
    }),
  );
  addEventListener("unhandledrejection", (e) =>
    push("js_rejection", {
      category: "error",
      error_type: "UnhandledRejection",
      error_message: String(e.reason?.message || e.reason),
      error_stack: e.reason?.stack,
    }),
  );
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      push("page_hidden", {
        time_on_page_ms: Math.round(performance.now() - t0),
        scroll_depth: depth,
      });
      flush();
    }
  });
  addEventListener("pagehide", flush);

  highEntropy().then((hev) => {
    const nav = performance.getEntriesByType("navigation")[0];
    push("page_view", {
      ...device(),
      ...hev,
      client: {
        ...device().client,
        ...hev.client,
        nav_type: nav?.type,
        load_ms: nav && Math.round(nav.loadEventEnd),
        ttfb_ms: nav && Math.round(nav.responseStart),
      },
    });
    flush();
  });
  setInterval(flush, 10000);
})();
