/* Outlived Idea Map preview — filters, search, threads, and detail drawer. */
(function () {
  "use strict";

  var DATA_URL = "/outlived/map/thinkers.json";
  var state = {
    data: null,
    query: "",
    era: "all",
    theme: "all",
    selectedId: null
  };

  var els = {};

  function $(id) { return document.getElementById(id); }

  function thinkerById(id) {
    return state.data.thinkers.find(function (t) { return t.id === id; });
  }

  function eraLabel(id) {
    var era = state.data.eras.find(function (e) { return e.id === id; });
    return era ? era.label : id;
  }

  function matches(thinker) {
    if (state.era !== "all" && thinker.era !== state.era) return false;
    if (state.theme !== "all" && thinker.themes.indexOf(state.theme) === -1) return false;
    if (!state.query) return true;
    var hay = [
      thinker.name,
      thinker.title,
      thinker.subtitle,
      thinker.statusLabel,
      thinker.outlived,
      (thinker.themes || []).join(" ")
    ].join(" ").toLowerCase();
    return hay.indexOf(state.query) !== -1;
  }

  function connectedIds(id) {
    var ids = {};
    var changed = true;
    ids[id] = true;
    while (changed) {
      changed = false;
      state.data.threads.forEach(function (thread) {
        if (ids[thread.from] && !ids[thread.to]) {
          ids[thread.to] = true;
          changed = true;
        }
        if (ids[thread.to] && !ids[thread.from]) {
          ids[thread.from] = true;
          changed = true;
        }
      });
    }
    return ids;
  }

  function visibleThinkers() {
    return state.data.thinkers.filter(matches);
  }

  function setPressed(group, value) {
    group.querySelectorAll("[data-filter-value]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-filter-value") === value ? "true" : "false");
    });
  }

  function renderFilters() {
    var eraRow = $("era-filters");
    var themeRow = $("theme-filters");
    eraRow.innerHTML = "";
    themeRow.innerHTML = "";

    function addChip(row, value, label, kind) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-chip";
      btn.setAttribute("data-filter-value", value);
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = label;
      btn.addEventListener("click", function () {
        if (kind === "era") state.era = value;
        else state.theme = value;
        setPressed(row, value);
        render();
      });
      row.appendChild(btn);
    }

    addChip(eraRow, "all", "All eras", "era");
    state.data.eras.forEach(function (era) { addChip(eraRow, era.id, era.label, "era"); });
    addChip(themeRow, "all", "All themes", "theme");
    state.data.themes.forEach(function (theme) { addChip(themeRow, theme.id, theme.label, "theme"); });
    setPressed(eraRow, state.era);
    setPressed(themeRow, state.theme);
  }

  function cardKicker(thinker) {
    if (thinker.status === "live") return "Live · Episode 1";
    if (thinker.status === "upcoming-s1") return "Season 1 · Episode " + thinker.episode;
    if (thinker.status === "upcoming-s2") return "Season 2 · Episode " + thinker.episode;
    if (thinker.status === "still-living") return "Still Living";
    return "Connecting figure";
  }

  function renderMap() {
    var stage = $("map-stage");
    var visible = visibleThinkers();
    var related = state.selectedId ? connectedIds(state.selectedId) : {};
    stage.querySelectorAll(".map-era").forEach(function (node) { node.remove(); });

    state.data.eras.forEach(function (era) {
      var people = visible.filter(function (t) { return t.era === era.id; });
      if (!people.length) return;
      var section = document.createElement("section");
      section.className = "map-era";
      section.setAttribute("aria-labelledby", "era-" + era.id);
      section.innerHTML = "<h2 id=\"era-" + era.id + "\">" + era.label + "</h2><span class=\"map-era-rule\" aria-hidden=\"true\"></span>";
      var grid = document.createElement("div");
      grid.className = "map-grid";
      people.forEach(function (thinker) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "map-card";
        btn.id = "card-" + thinker.id;
        btn.setAttribute("data-thinker", thinker.id);
        if (state.selectedId === thinker.id) btn.classList.add("is-selected");
        else if (related[thinker.id]) btn.classList.add("is-related");
        else if (state.selectedId) btn.classList.add("is-dimmed");
        btn.innerHTML =
          "<span class=\"map-card-kicker\">" + cardKicker(thinker) + "</span>" +
          "<span class=\"map-card-name\">" + thinker.name + "</span>" +
          "<span class=\"map-card-meta\">" + thinker.statusLabel + "</span>";
        btn.addEventListener("click", function () { selectThinker(thinker.id, true); });
        grid.appendChild(btn);
      });
      section.appendChild(grid);
      stage.appendChild(section);
    });

    var empty = $("map-empty");
    empty.hidden = visible.length > 0;
    $("map-status").textContent = visible.length + " of " + state.data.thinkers.length + " figures shown.";
    drawThreads();
    renderThreadList();
  }

  function cardCenter(id) {
    var card = document.getElementById("card-" + id);
    var stage = $("map-stage");
    if (!card || card.hidden) return null;
    var c = card.getBoundingClientRect();
    var s = stage.getBoundingClientRect();
    return {
      x: c.left - s.left + c.width / 2,
      y: c.top - s.top + c.height / 2
    };
  }

  function drawThreads() {
    var svg = $("map-threads");
    var stage = $("map-stage");
    svg.setAttribute("viewBox", "0 0 " + stage.clientWidth + " " + stage.clientHeight);
    svg.setAttribute("width", stage.clientWidth);
    svg.setAttribute("height", stage.clientHeight);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var component = state.selectedId ? connectedIds(state.selectedId) : null;
    state.data.threads.forEach(function (thread) {
      if (component && (!component[thread.from] || !component[thread.to])) return;
      var a = cardCenter(thread.from);
      var b = cardCenter(thread.to);
      if (!a || !b) return;
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      var midY = (a.y + b.y) / 2;
      path.setAttribute("d", "M " + a.x + " " + a.y + " C " + a.x + " " + midY + ", " + b.x + " " + midY + ", " + b.x + " " + b.y);
      if (component) path.classList.add("is-active");
      svg.appendChild(path);
    });
  }

  function renderThreadList() {
    var list = $("thread-list");
    list.innerHTML = "";
    var visibleIds = {};
    var component = state.selectedId ? connectedIds(state.selectedId) : null;
    visibleThinkers().forEach(function (t) { visibleIds[t.id] = true; });
    state.data.threads.forEach(function (thread) {
      if (!visibleIds[thread.from] || !visibleIds[thread.to]) return;
      if (component && (!component[thread.from] || !component[thread.to])) return;
      var from = thinkerById(thread.from);
      var to = thinkerById(thread.to);
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = from.name + " → " + to.name + "<span class=\"map-thread-label\">" + thread.label + "</span>";
      btn.addEventListener("click", function () { selectThinker(thread.from, true); });
      li.appendChild(btn);
      list.appendChild(li);
    });
    $("thread-empty").hidden = list.children.length > 0;
  }

  function relationLabel(relation) {
    if (relation === "direct") return "Direct";
    if (relation === "adjacent") return "Adjacent";
    if (relation === "published") return "On the episode page";
    return relation;
  }

  function receiptHtml(thinker) {
    if (thinker.receipt && thinker.receipt.kind === "published") {
      return "<ul class=\"map-receipt-list\">" + thinker.receipt.items.map(function (item) {
        return "<li><a href=\"" + item.url + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + item.label + "</a><span class=\"map-receipt-note\">" + item.note + "</span></li>";
      }).join("") + "</ul>";
    }
    if (thinker.receipt && thinker.receipt.kind === "connecting") {
      return "<p>This figure is on the map to keep a real line of influence visible. A primary-source receipt belongs to a published episode, not to a connecting card.</p>";
    }
    return "<p>Primary-source receipt publishing with episode.</p>";
  }

  function booksHtml(thinker) {
    var html = "";
    if (thinker.furtherReadingNote) html += "<p>" + thinker.furtherReadingNote + "</p>";
    if (!thinker.furtherReading || !thinker.furtherReading.length) {
      if (!thinker.furtherReadingNote) html += "<p>Further reading will publish with the episode.</p>";
      return html;
    }
    html += "<ul class=\"map-book-list\">" + thinker.furtherReading.map(function (book) {
      return "<li><strong>" + book.title + "</strong> — " + book.author +
        "<span class=\"map-book-rel\">" + relationLabel(book.relation) + "</span>" +
        "<span class=\"map-book-note\">" + book.note + "</span></li>";
    }).join("") + "</ul>";
    return html;
  }

  function relatedHtml(thinker) {
    var items = [];
    state.data.threads.forEach(function (thread) {
      var otherId = null;
      if (thread.from === thinker.id) otherId = thread.to;
      if (thread.to === thinker.id) otherId = thread.from;
      if (!otherId) return;
      var other = thinkerById(otherId);
      items.push("<li><button type=\"button\" data-related=\"" + other.id + "\">" + other.name + "</button><span class=\"map-book-note\">" + thread.label + "</span></li>");
    });
    if (!items.length) return "<p>No influence thread is drawn for this figure yet.</p>";
    return "<ul class=\"map-related-list\">" + items.join("") + "</ul>";
  }

  function openDrawer(thinker) {
    var drawer = $("map-drawer");
    var body = $("map-drawer-body");
    var links = "";
    if (thinker.path) {
      links += "<a class=\"read-link\" href=\"" + thinker.path + "\">Open the episode page →</a>";
    }
    if (thinker.youtubeWatch) {
      links += "<a class=\"read-link\" href=\"" + thinker.youtubeWatch + "\" target=\"_blank\" rel=\"noopener noreferrer\">Watch on YouTube</a>";
    }
    if (thinker.xVideo) {
      links += "<a class=\"read-link\" href=\"" + thinker.xVideo + "\" target=\"_blank\" rel=\"noopener noreferrer\">Watch on X</a>";
    }

    body.innerHTML =
      "<p class=\"outlived-kicker\">" + eraLabel(thinker.era) + "</p>" +
      "<h2 id=\"map-drawer-title\">" + thinker.name + "</h2>" +
      "<p class=\"map-drawer-sub\">" + thinker.subtitle + "</p>" +
      "<p class=\"map-status-line\">" + thinker.statusLabel + (thinker.scheduled ? " · " + thinker.scheduled : "") + "</p>" +
      (links ? "<div class=\"map-drawer-links\">" + links + "</div>" : "") +
      "<h3>What outlived them</h3><p>" + thinker.outlived + "</p>" +
      "<h3>Primary-source receipt</h3>" + receiptHtml(thinker) +
      "<h3>Further reading</h3>" + booksHtml(thinker) +
      "<h3>Connected threads</h3>" + relatedHtml(thinker);

    body.querySelectorAll("[data-related]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectThinker(btn.getAttribute("data-related"), true);
      });
    });

    drawer.hidden = false;
    $("map-drawer-backdrop").hidden = false;
    document.body.style.overflow = "hidden";
    $("map-drawer-close").focus();
  }

  function closeDrawer() {
    $("map-drawer").hidden = true;
    $("map-drawer-backdrop").hidden = true;
    document.body.style.overflow = "";
    if (state.selectedId) {
      var card = document.getElementById("card-" + state.selectedId);
      if (card) card.focus();
    }
  }

  function selectThinker(id, open) {
    state.selectedId = id;
    renderMap();
    if (open) openDrawer(thinkerById(id));
  }

  function render() {
    renderMap();
  }

  function bind() {
    $("map-search-input").addEventListener("input", function (e) {
      state.query = e.target.value.trim().toLowerCase();
      render();
    });
    $("map-drawer-close").addEventListener("click", closeDrawer);
    $("map-drawer-backdrop").addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !$("map-drawer").hidden) closeDrawer();
    });
    window.addEventListener("resize", function () { drawThreads(); });
  }

  function start(data) {
    state.data = data;
    renderFilters();
    bind();
    render();
  }

  fetch(DATA_URL)
    .then(function (res) {
      if (!res.ok) throw new Error("Could not load the idea map.");
      return res.json();
    })
    .then(start)
    .catch(function (err) {
      $("map-status").textContent = "The idea map could not be loaded.";
      console.error(err);
    });
})();
