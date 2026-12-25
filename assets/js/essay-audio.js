/* Optional essay audio bar. Shows native controls when an MP3 src is present. */
(function () {
  "use strict";
  var root = document.querySelector("[data-audio-player]");
  if (!root) return;

  var toggle = root.querySelector("[data-audio-toggle]");
  var panel = root.querySelector("[data-audio-panel]");
  var audio = root.querySelector("audio");
  var note = root.querySelector("[data-audio-note]");
  if (!toggle || !panel) return;

  var src = audio && (audio.getAttribute("src") || (audio.querySelector("source") && audio.querySelector("source").getAttribute("src")));
  if (audio) {
    if (src) {
      audio.hidden = false;
      if (note) note.hidden = true;
    } else {
      audio.hidden = true;
      if (note) note.hidden = false;
    }
  }

  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", open ? "false" : "true");
    panel.hidden = open;
    toggle.querySelector("[data-audio-state]").textContent = open ? "Show" : "Hide";
  });
})();
