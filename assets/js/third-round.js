/* The Third Round — first-party, privacy-conscious conversion tracking.
   Records non-PII events in this browser only. Never sends manuscript text,
   names, emails, or other personal data to ad platforms or third parties. */
(function () {
  "use strict";

  var STORE_KEY = "ks-tr-events";
  var ATTR_KEY = "ks-tr-attr";
  var REF_KEY = "ks-tr-ref";
  var MAX_EVENTS = 80;
  var SAFE = /^[A-Za-z0-9._-]{1,80}$/;
  var STRIPE_REF = /^[A-Za-z0-9_-]{8,200}$/;

  function readJson(key, fallback) {
    try {
      var raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeJson(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function clean(value) {
    var s = String(value || "").trim();
    return SAFE.test(s) ? s : "";
  }
  function query() {
    var out = {};
    try {
      var params = new URLSearchParams(window.location.search);
      params.forEach(function (v, k) { out[k] = v; });
    } catch (e) {}
    return out;
  }
  function attribution() {
    var saved = readJson(ATTR_KEY, null);
    var q = query();
    var next = {
      utm_source: clean(q.utm_source) || (saved && saved.utm_source) || "",
      utm_medium: clean(q.utm_medium) || (saved && saved.utm_medium) || "",
      utm_campaign: clean(q.utm_campaign) || (saved && saved.utm_campaign) || "",
      utm_content: clean(q.utm_content) || (saved && saved.utm_content) || "",
      gclid_present: Boolean(clean(q.gclid) || (saved && saved.gclid_present))
    };
    writeJson(ATTR_KEY, next);
    return next;
  }
  function tokenPart(value, fallback, maxLen) {
    var s = String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    if (!s) s = fallback;
    return s.slice(0, maxLen || 24);
  }
  function sessionRef() {
    var existing = "";
    try { existing = sessionStorage.getItem(REF_KEY) || ""; } catch (e) {}
    if (/^[a-z0-9]{8,16}$/.test(existing)) return existing;
    var ref = (Math.random().toString(36).slice(2, 10) + "xxxxxxxx").slice(0, 8);
    try { sessionStorage.setItem(REF_KEY, ref); } catch (e) {}
    return ref;
  }
  function sourceToken(attr) {
    if (attr.gclid_present || attr.utm_source === "google" || attr.utm_medium === "cpc") return "gads";
    return tokenPart(attr.utm_source, "direct", 16);
  }
  function groupToken(attr) {
    var raw = String(attr.utm_content || attr.utm_campaign || "").toLowerCase();
    if (/(^|_)(grpa|groupa|grp_a)(_|$)/.test(raw) || raw === "a") return "grpA";
    if (/(^|_)(grpb|groupb|grp_b)(_|$)/.test(raw) || raw === "b") return "grpB";
    return tokenPart(attr.utm_content || attr.utm_campaign, "none", 24);
  }
  function checkoutRef(tier) {
    var attr = attribution();
    var safeTier = tier === "29" || tier === "79" ? tier : "unk";
    var ref = [sourceToken(attr), groupToken(attr), safeTier, sessionRef()].join("_");
    ref = ref.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 200);
    return STRIPE_REF.test(ref) ? ref : "";
  }
  function record(name, detail) {
    var attr = attribution();
    var events = readJson(STORE_KEY, []);
    if (!Array.isArray(events)) events = [];
    events.push({
      t: Date.now(),
      e: name,
      p: location.pathname,
      utm_source: attr.utm_source || undefined,
      utm_medium: attr.utm_medium || undefined,
      utm_campaign: attr.utm_campaign || undefined,
      gclid_present: attr.gclid_present || undefined,
      d: detail || undefined
    });
    if (events.length > MAX_EVENTS) events = events.slice(-MAX_EVENTS);
    writeJson(STORE_KEY, events);
  }

  function tallyUrl(base) {
    var attr = attribution();
    var url;
    try { url = new URL(base, window.location.href); } catch (e) { return base; }
    url.searchParams.set("tier", url.searchParams.get("tier") || "preview");
    if (attr.utm_source) url.searchParams.set("utm_source", attr.utm_source);
    if (attr.utm_medium) url.searchParams.set("utm_medium", attr.utm_medium);
    var content = attr.utm_content || attr.utm_campaign;
    if (content) url.searchParams.set("utm_content", content);
    return url.toString();
  }

  function stripeUrl(base, tier) {
    var url;
    try { url = new URL(base); } catch (e) { return base; }
    var ref = checkoutRef(tier);
    if (ref) url.searchParams.set("client_reference_id", ref);
    return url.toString();
  }

  function decorateLinks() {
    document.querySelectorAll("a[data-preview-cta]").forEach(function (a) {
      a.setAttribute("href", tallyUrl(a.getAttribute("href")));
    });
    document.querySelectorAll("a[data-checkout]").forEach(function (a) {
      var tier = a.getAttribute("data-checkout") || "unknown";
      a.setAttribute("href", stripeUrl(a.getAttribute("href"), tier));
    });
  }

  function onClick(e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    if (a.hasAttribute("data-preview-cta")) {
      record("preview_cta", { dest: "tally" });
    }
    if (a.hasAttribute("data-checkout")) {
      record("checkout_start", { tier: a.getAttribute("data-checkout") });
    }
  }

  function watchSection(id, eventName) {
    var el = document.getElementById(id);
    if (!el || !("IntersectionObserver" in window)) return;
    var seen = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!seen && entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          seen = true;
          record(eventName, { id: id });
          io.disconnect();
        }
      });
    }, { threshold: [0.35] });
    io.observe(el);
  }

  attribution();
  decorateLinks();
  document.addEventListener("click", onClick, true);

  if (location.pathname.indexOf("/third-round") === 0) {
    record("qualified_visit", {
      landing: location.pathname === "/third-round/" || location.pathname === "/third-round"
    });
  }
  watchSection("before-after", "engage_before_after");
  watchSection("voice-proof", "engage_voice_proof");
  watchSection("chapters-sample", "engage_chapter_case");
  watchSection("case-original", "engage_case_file");
})();
