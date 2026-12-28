/* Reading shelf preview: loads /reading/shelf.json and renders the explorer. */
(function () {
  "use strict";

  var state = {
    data: null,
    view: "shelf",
    theme: "all",
    query: "",
    startId: null,
    openBookId: null,
    lastFocus: null
  };

  var els = {};

  function $(id) { return document.getElementById(id); }

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function bookRecord(id) {
    return byId(state.data.books, id) || byId(state.data.companions, id);
  }

  function themeLabel(themeId) {
    var theme = byId(state.data.themes, themeId);
    return theme ? theme.label : "";
  }

  function normalize(value) {
    return String(value || "").toLowerCase();
  }

  function matchesQuery(book, query) {
    if (!query) return true;
    var hay = [
      book.title,
      book.subtitle,
      book.author,
      book.note,
      themeLabel(book.theme),
      (book.topics || []).join(" ")
    ].join(" ");
    return normalize(hay).indexOf(query) !== -1;
  }

  function filteredBooks() {
    var query = normalize(state.query).trim();
    return state.data.books.filter(function (book) {
      if (state.theme !== "all" && book.theme !== state.theme) return false;
      return matchesQuery(book, query);
    });
  }

  function setView(view) {
    state.view = view;
    ["shelf", "pairings", "start"].forEach(function (name) {
      var panel = $("view-" + name);
      var tab = $("tab-" + name);
      var on = name === view;
      panel.hidden = !on;
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (view !== "shelf") closeDrawer(false);
  }

  function renderThemeTabs() {
    var html = '<button type="button" data-theme-filter="all" aria-selected="' + (state.theme === "all" ? "true" : "false") + '">All shelves</button>';
    state.data.themes.forEach(function (theme) {
      html += '<button type="button" data-theme-filter="' + theme.id + '" aria-selected="' + (state.theme === theme.id ? "true" : "false") + '">' + escapeHtml(theme.short) + "</button>";
    });
    els.themeTabs.innerHTML = html;
  }

  function renderShelf() {
    var books = filteredBooks();
    els.status.textContent = books.length === 1 ? "1 book on this shelf" : books.length + " books on this shelf";
    if (!books.length) {
      els.shelf.innerHTML = "";
      els.empty.hidden = false;
      return;
    }
    els.empty.hidden = true;
    els.shelf.innerHTML = books.map(function (book) {
      return (
        '<li><button class="shelf-card" type="button" data-theme="' + escapeHtml(book.theme) + '" data-book-id="' + escapeHtml(book.id) + '">' +
          '<span class="shelf-spine" aria-hidden="true"></span>' +
          '<span class="shelf-card-body">' +
            "<h3>" + escapeHtml(book.title) + "</h3>" +
            '<p class="shelf-author">' + escapeHtml(book.author) + "</p>" +
            '<span class="shelf-theme">' + escapeHtml(themeLabel(book.theme)) + "</span>" +
          "</span>" +
        "</button></li>"
      );
    }).join("");
  }

  function renderPairings() {
    els.pairings.innerHTML = state.data.pairings.map(function (pairing) {
      var books = pairing.books.map(function (id) {
        var book = bookRecord(id);
        var onShelf = !!byId(state.data.books, id);
        var extra = onShelf
          ? ' type="button" data-book-id="' + escapeHtml(id) + '"'
          : ' type="button" disabled';
        return (
          '<button class="pairing-book"' + extra + ">" +
            "<h3>" + escapeHtml(book.title) + "</h3>" +
            "<p>" + escapeHtml(book.author) + "</p>" +
          "</button>"
        );
      }).join("");
      return (
        '<article class="pairing-card" id="' + escapeHtml(pairing.id) + '">' +
          "<h2>" + escapeHtml(pairing.title) + "</h2>" +
          '<div class="pairing-books">' + books + "</div>" +
          '<p class="pairing-hook">' + escapeHtml(pairing.hook) + "</p>" +
          '<p class="pairing-thesis">' + escapeHtml(pairing.thesis) + "</p>" +
        "</article>"
      );
    }).join("");
  }

  function renderStart() {
    els.startChoices.innerHTML = state.data.startPaths.map(function (path) {
      return (
        '<button type="button" data-start-id="' + escapeHtml(path.id) + '" aria-pressed="' + (state.startId === path.id ? "true" : "false") + '">' +
          '<span class="choice-label">' + escapeHtml(path.label) + "</span>" +
          '<span class="choice-prompt">' + escapeHtml(path.prompt) + "</span>" +
        "</button>"
      );
    }).join("");

    if (!state.startId) {
      els.startResults.hidden = true;
      els.startResults.innerHTML = "";
      return;
    }

    var path = byId(state.data.startPaths, state.startId);
    var cards = path.books.map(function (id) {
      var book = byId(state.data.books, id);
      return (
        '<button class="start-book-card" type="button" data-theme="' + escapeHtml(book.theme) + '" data-book-id="' + escapeHtml(book.id) + '">' +
          '<span class="shelf-spine" aria-hidden="true"></span>' +
          '<span class="shelf-card-body">' +
            "<h3>" + escapeHtml(book.title) + "</h3>" +
            '<p class="shelf-author">' + escapeHtml(book.author) + "</p>" +
            '<p class="start-note">' + escapeHtml(book.note) + "</p>" +
          "</span>" +
        "</button>"
      );
    }).join("");

    els.startResults.hidden = false;
    els.startResults.innerHTML = "<h2>Start with these</h2><div class=\"start-books\">" + cards + "</div>";
  }

  function pairingButtons(book) {
    if (!book.pairings || !book.pairings.length) {
      return '<p class="drawer-empty">This book is not in the twelve unlikely pairings.</p>';
    }
    return "<ul>" + book.pairings.map(function (pairId) {
      var pairing = byId(state.data.pairings, pairId);
      var partnerId = pairing.books[0] === book.id ? pairing.books[1] : pairing.books[0];
      var partner = bookRecord(partnerId);
      return (
        "<li><button class=\"drawer-pair-btn\" type=\"button\" data-open-pairing=\"" + escapeHtml(pairId) + "\">" +
          escapeHtml(pairing.title) + " · with " + escapeHtml(partner.title) +
        "</button></li>"
      );
    }).join("") + "</ul>";
  }

  function outlivedList(book) {
    if (!book.outlived || !book.outlived.length) {
      return '<p class="drawer-empty">No Outlived episode is tied to this book yet.</p>';
    }
    var mapPath = state.data.page.mapPath;
    return "<ul>" + book.outlived.map(function (item) {
      var relation = item.relation === "direct" ? "Direct" : "Adjacent";
      return (
        "<li><a href=\"" + escapeHtml(mapPath) + "#" + escapeHtml(item.id) + "\">" + escapeHtml(item.label) + "</a>" +
        '<span class="relation-tag">' + relation + "</span></li>"
      );
    }).join("") + "</ul>";
  }

  function openDrawer(bookId, trigger) {
    var book = byId(state.data.books, bookId);
    if (!book) return;
    state.openBookId = bookId;
    state.lastFocus = trigger || document.activeElement;
    els.drawer.hidden = false;
    document.body.style.overflow = "hidden";
    els.drawerTitle.textContent = book.title;
    els.drawerAuthor.textContent = book.author + (book.subtitle ? " · " + book.subtitle : "");
    els.drawerTheme.textContent = themeLabel(book.theme);
    els.drawerNote.textContent = book.note;
    els.drawerOutlived.innerHTML = outlivedList(book);
    els.drawerPairings.innerHTML = pairingButtons(book);
    els.drawerClose.focus();
  }

  function closeDrawer(restoreFocus) {
    if (els.drawer.hidden) return;
    els.drawer.hidden = true;
    document.body.style.overflow = "";
    state.openBookId = null;
    if (restoreFocus !== false && state.lastFocus && state.lastFocus.focus) {
      state.lastFocus.focus();
    }
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function bind() {
    els.tabs.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-view]");
      if (!btn) return;
      setView(btn.getAttribute("data-view"));
    });

    els.themeTabs.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-theme-filter]");
      if (!btn) return;
      state.theme = btn.getAttribute("data-theme-filter");
      renderThemeTabs();
      renderShelf();
    });

    els.search.addEventListener("input", function () {
      state.query = els.search.value;
      renderShelf();
    });

    document.addEventListener("click", function (event) {
      var bookBtn = event.target.closest("[data-book-id]");
      if (bookBtn) {
        openDrawer(bookBtn.getAttribute("data-book-id"), bookBtn);
        return;
      }
      var startBtn = event.target.closest("[data-start-id]");
      if (startBtn) {
        state.startId = startBtn.getAttribute("data-start-id");
        renderStart();
        return;
      }
      var pairBtn = event.target.closest("[data-open-pairing]");
      if (pairBtn) {
        closeDrawer(false);
        setView("pairings");
        var target = document.getElementById(pairBtn.getAttribute("data-open-pairing"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    els.drawerClose.addEventListener("click", function () { closeDrawer(true); });
    els.drawerBackdrop.addEventListener("click", function () { closeDrawer(true); });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeDrawer(true);
    });
  }

  function showError() {
    els.status.textContent = "The shelf could not be loaded.";
  }

  function init(data) {
    state.data = data;
    $("reading-title").textContent = data.page.title;
    $("reading-dek").textContent = data.page.dek;
    $("reading-preview").textContent = data.page.previewNote;
    $("companion-essay").setAttribute("href", data.page.essayPath);
    $("companion-essay").textContent = data.page.essayTitle;
    renderThemeTabs();
    renderShelf();
    renderPairings();
    renderStart();
    bind();
    setView("shelf");
  }

  els.tabs = $("reading-views");
  els.themeTabs = $("theme-tabs");
  els.search = $("shelf-search");
  els.shelf = $("book-shelf");
  els.empty = $("empty-shelf");
  els.status = $("shelf-status");
  els.pairings = $("pairings-list");
  els.startChoices = $("start-choices");
  els.startResults = $("start-results");
  els.drawer = $("book-drawer");
  els.drawerClose = $("drawer-close");
  els.drawerBackdrop = $("drawer-backdrop");
  els.drawerTitle = $("drawer-title");
  els.drawerAuthor = $("drawer-author");
  els.drawerTheme = $("drawer-theme");
  els.drawerNote = $("drawer-note");
  els.drawerOutlived = $("drawer-outlived");
  els.drawerPairings = $("drawer-pairings");

  fetch("/reading/shelf.json")
    .then(function (res) {
      if (!res.ok) throw new Error("shelf");
      return res.json();
    })
    .then(init)
    .catch(showError);
})();
