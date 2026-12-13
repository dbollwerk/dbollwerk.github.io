/* Lab master-detail. Selection stays in the URL hash:
   #bgp-artgen  #gis-gaea  #unreal-studies  #ai-experiments
   Up/Down move and select. Enter selects the focused project. */
(function () {
  "use strict";

  var isPreview = ["localhost", "127.0.0.1", ""].includes(location.hostname) || new URLSearchParams(location.search).get("preview") === "1";

  var root = document.querySelector("[data-lab]");
  if (!root) return;

  var frames = root.querySelectorAll("[data-media-frame]");
  for (var f = 0; f < frames.length; f++) {
    var frame = frames[f];
    var real = frame.querySelector("img[src], video[src], iframe[src]");
    if (real) {
      frame.hidden = false;
      var frameLabel = frame.querySelector("[data-frame-label]");
      if (frameLabel) frameLabel.remove();
    } else if (isPreview) {
      frame.hidden = false;
    } else {
      frame.remove();
    }
  }

  var list = root.querySelector(".lab-index");
  var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-lab-id]"));
  var panels = {};
  var order = [];
  var current = "";

  tabs.forEach(function (tab) {
    var id = tab.getAttribute("data-lab-id");
    var panel = root.querySelector('[data-lab-panel="' + id + '"]');
    if (!id || !panel) return;
    panels[id] = panel;
    order.push(id);
    tab.addEventListener("click", function () {
      select(id, "click");
    });
    tab.addEventListener("keydown", function (event) {
      onKey(event, id);
    });
  });

  if (!order.length) return;

  var narrow = window.matchMedia("(max-width: 900px)");
  function setOrientation() {
    if (!list) return;
    list.setAttribute("aria-orientation", narrow.matches ? "horizontal" : "vertical");
  }
  setOrientation();
  if (typeof narrow.addEventListener === "function") {
    narrow.addEventListener("change", setOrientation);
  } else if (typeof narrow.addListener === "function") {
    narrow.addListener(setOrientation);
  }

  select(idFromLocation() || order[0], "init");

  window.addEventListener("hashchange", function () {
    select(idFromLocation() || order[0], "hash");
  });
  window.addEventListener("popstate", function () {
    select(idFromLocation() || order[0], "hash");
  });

  function onKey(event, id) {
    var delta = 0;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") delta = 1;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") delta = -1;
    if (event.key === "Home") delta = "home";
    if (event.key === "End") delta = "end";
    if (delta === 0 && event.key !== "Enter") return;
    if (event.key === "Enter") {
      select(id, "key");
      return;
    }
    event.preventDefault();
    var index = order.indexOf(id);
    var nextIndex = index;
    if (delta === "home") nextIndex = 0;
    else if (delta === "end") nextIndex = order.length - 1;
    else nextIndex = (index + delta + order.length) % order.length;
    var nextId = order[nextIndex];
    select(nextId, "key");
    var nextTab = tabFor(nextId);
    if (nextTab) nextTab.focus();
  }

  function select(id, source) {
    if (!panels[id]) id = order[0];
    current = id;
    order.forEach(function (key) {
      var on = key === id;
      var tab = tabFor(key);
      if (tab) {
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      }
      panels[key].hidden = !on;
    });
    var nextHash = "#" + id;
    if (source !== "hash" && source !== "init" && location.hash !== nextHash) {
      history.pushState({ lab: id }, "", nextHash);
    } else if (source === "init" && idFromLocation() && idFromLocation() !== id) {
      history.replaceState({ lab: id }, "", nextHash);
    }
    if (source === "key") {
      var active = tabFor(id);
      if (active && typeof active.scrollIntoView === "function") {
        active.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  }

  function tabFor(id) {
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute("data-lab-id") === id) return tabs[i];
    }
    return null;
  }

  function idFromLocation() {
    var raw = (location.hash || "").replace(/^#/, "");
    if (!raw) return "";
    try { raw = decodeURIComponent(raw); } catch (err) { /* keep raw */ }
    return panels[raw] ? raw : "";
  }
})();
