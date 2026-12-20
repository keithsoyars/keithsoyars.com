/* keithsoyars.com — theme (site-wide) and essay text size. Both remembered in localStorage. */
(function () {
  "use strict";
  var root = document.documentElement;
  var THEMES = ["paper", "day", "night"];
  var NAMES = { paper: "Paper", day: "Day", night: "Night" };
  var THEME_KEY = "ks-theme";
  var SIZE_KEY = "ks-essay-size";
  var MAX_SIZE = 4;

  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function currentTheme() {
    var t = root.getAttribute("data-theme");
    return THEMES.indexOf(t) > -1 ? t : "paper";
  }
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim());
    var btn = document.querySelector("[data-theme-toggle]");
    if (btn) {
      var next = THEMES[(THEMES.indexOf(t) + 1) % THEMES.length];
      btn.querySelector("[data-theme-name]").textContent = NAMES[t];
      btn.setAttribute("aria-label", "Color theme: " + NAMES[t] + ". Switch to " + NAMES[next] + ".");
      btn.setAttribute("title", "Color theme: " + NAMES[t]);
    }
  }

  var toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    toggle.hidden = false;
    applyTheme(currentTheme());
    toggle.addEventListener("click", function () {
      var next = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length];
      store(THEME_KEY, next);
      applyTheme(next);
    });
  }

  /* Follow the device setting if the visitor changes it and has not chosen a theme. */
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem(THEME_KEY); } catch (err) {}
      if (THEMES.indexOf(saved) === -1) applyTheme(e.matches ? "night" : "paper");
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
  }

  /* Essay text size (A− / A+), essays only */
  var group = document.querySelector("[data-size-controls]");
  if (group) {
    group.hidden = false;
    var buttons = group.querySelectorAll("button[data-size-step]");
    var status = group.querySelector("[data-size-status]");
    var size = function () {
      var s = parseInt(root.getAttribute("data-size"), 10);
      return isNaN(s) ? 2 : Math.min(MAX_SIZE, Math.max(0, s));
    };
    var render = function () {
      var s = size();
      root.setAttribute("data-size", String(s));
      buttons.forEach(function (b) {
        var step = parseInt(b.getAttribute("data-size-step"), 10);
        b.disabled = step < 0 ? s === 0 : s === MAX_SIZE;
      });
    };
    render();
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var step = parseInt(b.getAttribute("data-size-step"), 10);
        var s = Math.min(MAX_SIZE, Math.max(0, size() + step));
        root.setAttribute("data-size", String(s));
        store(SIZE_KEY, String(s));
        render();
        if (status) status.textContent = "Text size " + (s + 1) + " of " + (MAX_SIZE + 1);
      });
    });
  }
})();
