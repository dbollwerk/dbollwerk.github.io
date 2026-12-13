/* Live breakdown for any page with [data-reel="featured|film|commercial"].
   Reads window.REELS, syncs the Vimeo embed, and seeks from the shot sheet.
   Listens to the official player events: timeupdate, seeked, pause. */
(function () {
  "use strict";

  var isPreview = ["localhost", "127.0.0.1", ""].includes(location.hostname) || new URLSearchParams(location.search).get("preview") === "1";

  var VIMEO_QUERY = "?title=0&byline=0&portrait=0&badge=0&autopause=0&color=b89a6e&dnt=1";

  var root = document.querySelector("[data-reel]");
  if (!root || !window.REELS) return;

  var key = root.getAttribute("data-reel") || "";
  var data = window.REELS[key];
  var iframe = root.querySelector("iframe");
  var toggle = root.querySelector("[data-live-toggle]");
  var stateEl = root.querySelector("[data-live-state]");
  var panel = root.querySelector("[data-live-panel]");
  var tc = root.querySelector("[data-live-tc]");
  var timecodeEl = root.querySelector("[data-timecode]");
  var transportEl = root.querySelector("[data-play-state]");
  var shotEl = root.querySelector("[data-live-shot]");
  var emptyEl = root.querySelector("[data-live-empty]");
  var kickerEl = root.querySelector("[data-shot-kicker]");
  var labelEl = root.querySelector("[data-shot-label]");
  var rangeEl = root.querySelector("[data-shot-range]");
  var roleEl = root.querySelector("[data-shot-role]");
  var toolsEl = root.querySelector("[data-shot-tools]");
  var listEl = root.querySelector("[data-shot-list]");
  var countEl = root.querySelector("[data-shot-count]");
  var reelKicker = root.querySelector("[data-reel-kicker]");
  var noteEl = document.querySelector("[data-reel-note]");

  var shots = [];
  var activeIndex = null;
  var player = null;
  var playerReady = false;
  var pendingSeek = null;
  var transportName = "Ready";
  var hasPlayed = false;

  if (!data) {
    if (isPreview) {
      revealBreakdown();
      writeEmptySheet("No reel configured for \"" + key + "\". Add it in js/reels-data.js.");
    } else omitBreakdown();
    return;
  }

  shots = normalize(data.shots).filter(function (shot) {
    return isPreview || !shot.isPlaceholder;
  });

  if (reelKicker && data.label) reelKicker.textContent = data.label;
  if (iframe && data.label) iframe.title = "Dan Bollwerk — " + data.label;
  if (noteEl && typeof data.note === "string") {
    if (data.note) noteEl.textContent = data.note;
    else noteEl.hidden = true;
  }
  if (iframe && data.vimeoId) syncSrc(iframe, data.vimeoId);

  if (!shots.length && !isPreview) {
    omitBreakdown();
  } else {
    revealBreakdown();
    buildSheet();
    bindToggle();
    applyReadout(0, findShot(0), "Ready");
  }

  window.initReelPlayer = function () {
    attachPlayer();
  };

  window.addEventListener("load", function () {
    attachPlayer();
  });

  attachPlayer();

  function attachPlayer() {
    if (player || !iframe) return;
    if (!window.Vimeo || typeof window.Vimeo.Player !== "function") return;
    try {
      player = new window.Vimeo.Player(iframe);
    } catch (err) {
      player = null;
      return;
    }
    bindPlayer(player);
  }

  function bindPlayer(next) {
    next.on("play", function (event) {
      hasPlayed = true;
      var seconds = secondsOf(event);
      applyReadout(seconds, findShot(seconds), "Playing");
    });

    next.on("timeupdate", function (event) {
      hasPlayed = true;
      var seconds = secondsOf(event);
      applyReadout(seconds, findShot(seconds), "Playing");
    });

    next.on("pause", function (event) {
      var seconds = secondsOf(event);
      applyReadout(seconds, findShot(seconds), hasPlayed ? "Paused" : "Ready");
    });

    next.on("seeked", function (event) {
      var seconds = secondsOf(event);
      if (typeof next.getPaused !== "function") {
        applyReadout(seconds, findShot(seconds), parkedState());
        return;
      }
      next.getPaused().then(function (paused) {
        if (!paused) hasPlayed = true;
        applyReadout(seconds, findShot(seconds), paused ? parkedState() : "Playing");
      }).catch(function () {
        applyReadout(seconds, findShot(seconds), parkedState());
      });
    });

    var ready = typeof next.ready === "function" ? next.ready() : Promise.resolve();
    ready.then(function () {
      playerReady = true;
      if (pendingSeek !== null && typeof next.setCurrentTime === "function") {
        var queued = pendingSeek;
        pendingSeek = null;
        return next.setCurrentTime(queued);
      }
      if (typeof next.getCurrentTime !== "function") return 0;
      return next.getCurrentTime();
    }).then(function (seconds) {
      if (typeof seconds !== "number") return;
      if (typeof next.getPaused !== "function") {
        applyReadout(seconds, findShot(seconds), "Ready");
        return;
      }
      return next.getPaused().then(function (paused) {
        if (!paused) hasPlayed = true;
        applyReadout(seconds, findShot(seconds), paused ? parkedState() : "Playing");
      });
    }).catch(function () {
      playerReady = true;
    });
  }

  function bindToggle() {
    var on = !toggle || toggle.getAttribute("aria-pressed") !== "false";
    setLive(on);
    if (!toggle) return;
    toggle.addEventListener("click", function () {
      setLive(toggle.getAttribute("aria-pressed") !== "true");
    });
  }

  function omitBreakdown() {
    var nodes = root.querySelectorAll("[data-reel-breakdown]");
    for (var i = 0; i < nodes.length; i++) nodes[i].remove();
  }

  function revealBreakdown() {
    document.documentElement.setAttribute("data-breakdown", "on");
    var nodes = root.querySelectorAll("[data-reel-breakdown]");
    var sheet = null;
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].hidden = false;
      nodes[i].style.display = "";
      if (nodes[i].classList.contains("sheet")) sheet = nodes[i];
    }
    if (sheet) sheet.open = true;
  }

  function setLive(on) {
    if (toggle) toggle.setAttribute("aria-pressed", on ? "true" : "false");
    if (stateEl) stateEl.textContent = on ? "ON" : "OFF";
    root.classList.toggle("is-live-off", !on);
    if (panel) panel.hidden = !on;
    if (tc) tc.hidden = !on;
  }

  function buildSheet() {
    if (countEl) {
      countEl.textContent = shots.length === 1 ? "1 shot" : shots.length + " shots";
    }
    if (!listEl) return;
    listEl.textContent = "";
    if (!shots.length) {
      writeEmptySheet("No shots yet. Add them in js/reels-data.js.");
      return;
    }
    shots.forEach(function (shot, index) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "shot-row";
      button.setAttribute("data-index", String(index));
      button.setAttribute("data-start", String(shot.startSeconds));
      button.appendChild(cell("Timecode", formatTimecode(shot.startSeconds) + " \u2014 " + formatTimecode(shot.endSeconds), "cell-time"));
      button.appendChild(cell("Shot", shot.label, "cell-shot"));
      button.appendChild(cell("Role", shot.role || "\u2014", "cell-role"));
      button.appendChild(cell("Tools", shot.tools || "\u2014", "cell-tools"));
      button.addEventListener("click", function () {
        seekTo(index);
      });
      item.appendChild(button);
      listEl.appendChild(item);
    });
  }

  function writeEmptySheet(message) {
    if (!listEl) return;
    listEl.textContent = "";
    var item = document.createElement("li");
    item.className = "sheet-empty";
    item.textContent = message;
    listEl.appendChild(item);
  }

  function cell(name, value, className) {
    var wrap = document.createElement("span");
    wrap.className = "cell " + className;
    var nameEl = document.createElement("span");
    nameEl.className = "cell-name";
    nameEl.textContent = name;
    var valueEl = document.createElement("span");
    valueEl.className = "cell-value";
    valueEl.textContent = value;
    wrap.appendChild(nameEl);
    wrap.appendChild(valueEl);
    return wrap;
  }

  function parkedState() {
    return hasPlayed ? "Paused" : "Ready";
  }

  function seekTo(index) {
    var shot = shots[index];
    if (!shot) return;
    applyReadout(shot.startSeconds, index, transportName === "Playing" ? "Playing" : parkedState());
    if (!player || !playerReady || typeof player.setCurrentTime !== "function") {
      pendingSeek = shot.startSeconds;
      return;
    }
    player.setCurrentTime(shot.startSeconds).catch(function () {
      pendingSeek = shot.startSeconds;
    });
  }

  function applyReadout(seconds, index, transport) {
    var name = transport || "Ready";
    transportName = name;
    if (timecodeEl) timecodeEl.textContent = formatTimecode(seconds);
    if (transportEl) transportEl.textContent = name;
    if (tc) {
      tc.classList.toggle("is-playing", name === "Playing");
      tc.classList.toggle("is-paused", name === "Paused");
      tc.classList.toggle("is-ready", name === "Ready");
    }
    root.setAttribute("data-transport", name);
    if (index === activeIndex) return;
    activeIndex = index;
    highlight(index);
    if (index < 0 || !shots[index]) {
      if (shotEl) shotEl.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }
    var shot = shots[index];
    if (emptyEl) emptyEl.hidden = true;
    if (shotEl) shotEl.hidden = false;
    if (kickerEl) {
      kickerEl.textContent = "Shot " + pad(index + 1) + " / " + pad(shots.length);
    }
    if (labelEl) labelEl.textContent = shot.label;
    if (rangeEl) {
      rangeEl.textContent = formatTimecode(shot.startSeconds) + " \u2014 " + formatTimecode(shot.endSeconds);
    }
    if (roleEl) roleEl.textContent = shot.role || "\u2014";
    if (toolsEl) toolsEl.textContent = shot.tools || "\u2014";
  }

  function highlight(index) {
    var buttons = root.querySelectorAll(".shot-row");
    for (var i = 0; i < buttons.length; i++) {
      var active = Number(buttons[i].getAttribute("data-index")) === index;
      buttons[i].classList.toggle("is-active", active);
      if (active) buttons[i].setAttribute("aria-current", "true");
      else buttons[i].removeAttribute("aria-current");
    }
  }

  function findShot(seconds) {
    var t = typeof seconds === "number" ? seconds : 0;
    for (var i = 0; i < shots.length; i++) {
      if (t >= shots[i].startSeconds && t < shots[i].endSeconds) return i;
    }
    return -1;
  }

  function normalize(list) {
    var clean = (list || []).filter(function (shot) {
      return shot && typeof shot.startSeconds === "number" && isFinite(shot.startSeconds);
    }).map(function (shot) {
      return {
        label: shot.label || "Untitled shot",
        startSeconds: shot.startSeconds,
        endSeconds: typeof shot.endSeconds === "number" ? shot.endSeconds : null,
        role: shot.role || "",
        tools: shot.tools || "",
        isPlaceholder: shot.isPlaceholder === true
      };
    }).sort(function (a, b) {
      return a.startSeconds - b.startSeconds;
    });

    for (var i = 0; i < clean.length; i++) {
      var nextStart = i + 1 < clean.length ? clean[i + 1].startSeconds : null;
      if (!(clean[i].endSeconds > clean[i].startSeconds)) {
        clean[i].endSeconds = nextStart !== null ? nextStart : clean[i].startSeconds + 1;
      }
    }
    return clean;
  }

  function syncSrc(frame, id) {
    var idString = String(id);
    var src = frame.getAttribute("src") || "";
    var match = src.match(/video\/(\d+)/);
    if (match && match[1] === idString) return;
    frame.setAttribute("src", "https://player.vimeo.com/video/" + encodeURIComponent(idString) + VIMEO_QUERY);
  }

  function secondsOf(event) {
    return event && typeof event.seconds === "number" ? event.seconds : 0;
  }

  function formatTimecode(seconds) {
    if (typeof seconds !== "number" || !isFinite(seconds)) return "\u2014";
    var whole = Math.max(0, Math.floor(seconds + 1e-6));
    var h = Math.floor(whole / 3600);
    var m = Math.floor((whole % 3600) / 60);
    var s = whole % 60;
    if (h > 0) return h + ":" + pad(m) + ":" + pad(s);
    return pad(m) + ":" + pad(s);
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }
})();
