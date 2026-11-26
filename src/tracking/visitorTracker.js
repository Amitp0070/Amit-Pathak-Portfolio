/* ------------------------------------------------------------------ *
 * visitorTracker.js — passive, frontend-only visitor tracking.
 *
 * One shared URL. No backend of your own, no npm dependencies.
 * Each visit is sent to BOTH Telegram (instant ping) and a Google
 * Sheet (searchable log). Location/network come from a free geo-IP
 * API; the device "fingerprint" + a stored id recognise returning
 * visitors; an IntersectionObserver + click/scroll listeners score
 * engagement. Everything runs after first paint and never blocks.
 *
 * Keys are read from Vite env vars (see .env.example). NOTE: anything
 * prefixed VITE_ is embedded in the built JS and is therefore PUBLIC
 * — this is an accepted trade-off of a no-backend setup. The bot can
 * only message YOU; rotate the token via @BotFather if it is abused.
 * ------------------------------------------------------------------ */

const ENV = import.meta.env;

const CONFIG = {
  telegramToken: ENV.VITE_TELEGRAM_BOT_TOKEN || "",
  telegramChatId: ENV.VITE_TELEGRAM_CHAT_ID || "",
  sheetUrl: ENV.VITE_SHEET_WEBAPP_URL || "",
  // Free, no-key geo-IP service. Swap via VITE_GEO_API_URL if you like.
  geoUrl: ENV.VITE_GEO_API_URL || "https://ipwho.is/",
  // Track during `npm run dev` too (default: production only).
  trackInDev: ENV.VITE_TRACK_IN_DEV === "true",
  // Verbose console logging + expose window.__vtFlush() for testing.
  debug: ENV.VITE_TRACK_DEBUG === "true",
  // How long to wait before flushing if the visitor never leaves (ms).
  idleFlushMs: 45000,
};

// Sections to watch for "what did they read" (present ones only).
const SECTION_IDS = [
  "hero",
  "about",
  "skills",
  "experience",
  "projects",
  "certifications",
  "education",
  "contact",
  "closing",
];

const LS = {
  id: "vt_visitor_id",
  count: "vt_visit_count",
  first: "vt_first_seen",
};

const log = (...a) => CONFIG.debug && console.info("[tracker]", ...a);
const safeLS = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode / blocked */
    }
  },
};

/* ---------- identity ---------- */

function randomId() {
  try {
    return crypto.randomUUID().slice(0, 8);
  } catch {
    return Math.random().toString(36).slice(2, 10);
  }
}

// A cheap, dependency-free device fingerprint. Not perfectly stable,
// but good enough to recognise the same browser across visits.
async function makeFingerprint() {
  const parts = [
    navigator.userAgent,
    navigator.language,
    (navigator.languages || []).join(","),
    navigator.platform,
    navigator.hardwareConcurrency,
    navigator.deviceMemory,
    navigator.maxTouchPoints,
    screen.width + "x" + screen.height + "x" + screen.colorDepth,
    window.devicePixelRatio,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    new Date().getTimezoneOffset(),
  ];

  // canvas signal
  try {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial'";
    ctx.fillStyle = "#f60";
    ctx.fillRect(0, 0, 60, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("fp-❤︎-42", 2, 2);
    parts.push(c.toDataURL().slice(-60));
  } catch {
    /* blocked */
  }

  // webgl signal
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    const dbg = gl && gl.getExtension("WEBGL_debug_renderer_info");
    if (dbg) {
      parts.push(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL));
      parts.push(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
    }
  } catch {
    /* blocked */
  }

  const raw = parts.join("|");
  try {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(raw),
    );
    return Array.from(new Uint8Array(buf))
      .slice(0, 6)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    // fallback: simple djb2 hash
    let h = 5381;
    for (let i = 0; i < raw.length; i++) h = (h * 33) ^ raw.charCodeAt(i);
    return (h >>> 0).toString(16);
  }
}

function resolveVisitor() {
  let id = safeLS.get(LS.id);
  const firstTime = !id;
  if (!id) {
    id = randomId();
    safeLS.set(LS.id, id);
    safeLS.set(LS.first, new Date().toISOString());
  }
  const count = (parseInt(safeLS.get(LS.count) || "0", 10) || 0) + 1;
  safeLS.set(LS.count, String(count));
  return { id, count, status: firstTime ? "NEW" : "RETURNING" };
}

/* ---------- environment parsing ---------- */

function parseUA() {
  const ua = navigator.userAgent;
  const isMobile =
    /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || navigator.maxTouchPoints > 1;

  let os = "Unknown";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Unknown";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  return {
    device: isMobile ? "Mobile" : "Desktop",
    os,
    browser,
    language: navigator.language || "",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    userAgent: ua,
  };
}

async function fetchGeo() {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(CONFIG.geoUrl, { signal: ctrl.signal });
    clearTimeout(t);
    const d = await res.json();
    // ipwho.is shape (with graceful fallbacks for other providers)
    return {
      city: d.city || d.region || "",
      region: d.region || d.region_name || "",
      country: d.country || d.country_name || "",
      org:
        (d.connection && (d.connection.org || d.connection.isp)) ||
        d.org ||
        d.isp ||
        d.asn ||
        "",
      geoTz: (d.timezone && (d.timezone.id || d.timezone)) || "",
    };
  } catch (e) {
    log("geo failed", e);
    return { city: "", region: "", country: "", org: "", geoTz: "" };
  }
}

/* ---------- engagement ---------- */

function startEngagement() {
  const state = {
    startedAt: Date.now(),
    sections: [],
    clicks: [],
    scrollDepth: 0,
  };

  // sections read, in order
  const seen = new Set();
  let observer = null;
  try {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !seen.has(en.target.id)) {
            seen.add(en.target.id);
            state.sections.push(en.target.id);
          }
        });
      },
      { threshold: 0.5 },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  } catch {
    /* no IO */
  }

  // meaningful clicks (links)
  const onClick = (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    let label = (a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 30);
    if (!label) {
      try {
        label = new URL(href, location.href).hostname;
      } catch {
        label = href.slice(0, 30);
      }
    }
    if (state.clicks.length < 15) state.clicks.push(label);
  };
  document.addEventListener("click", onClick, true);

  // max scroll depth %
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? Math.round(((h.scrollTop || window.scrollY) / max) * 100) : 0;
    if (pct > state.scrollDepth) state.scrollDepth = Math.min(100, pct);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  state._cleanup = () => {
    try {
      observer && observer.disconnect();
    } catch {
      /* noop */
    }
    document.removeEventListener("click", onClick, true);
    window.removeEventListener("scroll", onScroll);
  };
  return state;
}

function scoreOf(durationSec, sections, clicks, scrollDepth) {
  const s =
    Math.min(durationSec / 6, 40) + // up to 40 for time
    sections.length * 6 + // 6 per section read
    clicks.length * 8 + // 8 per click
    scrollDepth * 0.2; // up to 20 for scroll
  const n = Math.round(s);
  const tier = n >= 70 ? "🔥 Hot" : n >= 35 ? "🙂 Warm" : "❄️ Cold";
  return { score: n, tier };
}

/* ---------- sending ---------- */

function telegramMessage(p) {
  const loc = [p.city, p.country].filter(Boolean).join(", ") || "Unknown location";
  const lines = [
    `${p.tier} · ${p.status === "NEW" ? "🆕 New visitor" : "🔁 Returning (#" + p.visitCount + ")"}`,
    `📍 ${loc}${p.org ? " · " + p.org : ""}`,
    `💻 ${p.device} · ${p.os} · ${p.browser}`,
    `🕒 ${p.timezone || p.geoTz || ""} · lang ${p.language || "?"}`,
    p.referrer ? `↪️ From: ${p.referrer}` : "↪️ From: direct",
    p.query ? `🔖 ${p.query}` : null,
    `📖 Read: ${p.sections.length ? p.sections.join(" › ") : "—"}`,
    p.clicks.length ? `🖱️ Clicks: ${p.clicks.join(", ")}` : null,
    `📊 Scroll ${p.scrollDepth}% · ⏱️ ${p.durationSec}s · score ${p.score}`,
    `🆔 ${p.visitorId} · fp ${p.fingerprint}`,
  ].filter(Boolean);
  return lines.join("\n");
}

function send(payload) {
  // Telegram — fire-and-forget via sendBeacon (survives page unload)
  if (CONFIG.telegramToken && CONFIG.telegramChatId) {
    try {
      const url = `https://api.telegram.org/bot${CONFIG.telegramToken}/sendMessage`;
      const body = new URLSearchParams({
        chat_id: CONFIG.telegramChatId,
        text: telegramMessage(payload),
        disable_web_page_preview: "true",
      }).toString();
      const blob = new Blob([body], {
        type: "application/x-www-form-urlencoded",
      });
      if (!(navigator.sendBeacon && navigator.sendBeacon(url, blob))) {
        fetch(url, { method: "POST", body: blob, mode: "no-cors", keepalive: true });
      }
    } catch (e) {
      log("telegram send failed", e);
    }
  }

  // Google Sheet — JSON to the Apps Script web app
  if (CONFIG.sheetUrl) {
    try {
      const json = JSON.stringify(payload);
      const blob = new Blob([json], { type: "text/plain;charset=utf-8" });
      if (!(navigator.sendBeacon && navigator.sendBeacon(CONFIG.sheetUrl, blob))) {
        fetch(CONFIG.sheetUrl, {
          method: "POST",
          body: json,
          mode: "no-cors",
          keepalive: true,
        });
      }
    } catch (e) {
      log("sheet send failed", e);
    }
  }

  log("sent", payload);
}

/* ---------- orchestration ---------- */

let started = false;

export async function initVisitorTracking() {
  if (started) return;
  started = true;

  if (!import.meta.env.PROD && !CONFIG.trackInDev) {
    log("dev mode — tracking disabled (set VITE_TRACK_IN_DEV=true to enable)");
    return;
  }
  if (!CONFIG.telegramToken && !CONFIG.sheetUrl) {
    log("no destinations configured — set VITE_TELEGRAM_* and/or VITE_SHEET_WEBAPP_URL");
    return;
  }

  const visitor = resolveVisitor();
  const env = parseUA();
  const engagement = startEngagement();
  const [fingerprint, geo] = await Promise.all([makeFingerprint(), fetchGeo()]);

  let sent = false;
  const flush = () => {
    if (sent) return;
    sent = true;
    const durationSec = Math.round((Date.now() - engagement.startedAt) / 1000);
    const { score, tier } = scoreOf(
      durationSec,
      engagement.sections,
      engagement.clicks,
      engagement.scrollDepth,
    );
    engagement._cleanup && engagement._cleanup();
    send({
      visitorId: visitor.id,
      status: visitor.status,
      visitCount: visitor.count,
      fingerprint,
      city: geo.city,
      region: geo.region,
      country: geo.country,
      org: geo.org,
      geoTz: geo.geoTz,
      device: env.device,
      os: env.os,
      browser: env.browser,
      language: env.language,
      timezone: env.timezone,
      referrer: document.referrer || "",
      query: (location.search || "").replace(/^\?/, ""),
      sections: engagement.sections,
      clicks: engagement.clicks,
      scrollDepth: engagement.scrollDepth,
      durationSec,
      score,
      tier,
      userAgent: env.userAgent,
      page: location.href,
    });
  };

  // Send once: whichever happens first.
  const onHide = () => document.visibilityState === "hidden" && flush();
  document.addEventListener("visibilitychange", onHide);
  window.addEventListener("pagehide", flush);
  window.addEventListener("beforeunload", flush);
  setTimeout(flush, CONFIG.idleFlushMs); // fallback if they never leave

  if (CONFIG.debug) window.__vtFlush = flush; // manual trigger for testing
  log("initialised", { visitor, env, geo, fingerprint });
}
