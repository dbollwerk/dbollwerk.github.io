/* Photography wall for /photography/
   Shortest-column masonry with uneven column widths, a category filter,
   and a fullscreen viewer limited to the photos on screen.
   An empty library shows the note on the public site. localhost and
   ?preview=1 draw sample tiles instead. */
(function () {
  "use strict";

  var GAP = 8;
  var SVG_NS = "http://www.w3.org/2000/svg";
  var CATS = [
    { id: "all", label: "All", hash: "" },
    { id: "concert", label: "Concert", hash: "concert" },
    { id: "landscape", label: "Landscape", hash: "landscape" },
    { id: "fine-art", label: "Fine Art", hash: "fine-art" },
    { id: "portraits", label: "Portraits", hash: "portraits" },
    { id: "wedding", label: "Wedding", hash: "wedding" },
    { id: "instagram", label: "Instagram", hash: "instagram" }
  ];
  var KNOWN = { concert: 1, landscape: 1, "fine-art": 1, portraits: 1, portrait: 1, wedding: 1, instagram: 1 };

  var isPreview = ["localhost", "127.0.0.1", ""].includes(location.hostname) || new URLSearchParams(location.search).get("preview") === "1";

  var root = document.querySelector("[data-gallery]");
  var split = document.querySelector("[data-photo]");
  if (!root || !split) return;

  var pending = document.querySelector("[data-gallery-pending]");
  var previewKicker = document.querySelector("[data-preview-kicker]");
  var igFeature = document.querySelector("[data-ig-feature]");
  var labelEl = document.querySelector("[data-cat-label]");
  var shuffleBtn = document.querySelector("[data-shuffle]");
  var catList = split.querySelector("[data-cat-list]");
  var tabs = Array.prototype.slice.call(split.querySelectorAll("[data-cat]"));

  var photos = realPhotos();
  var usingPreview = !photos.length && isPreview;
  var catalog = usingPreview ? previewEntries() : photos.map(photoEntry);
  catalog.forEach(function (entry, index) {
    entry.id = "p" + index;
    entry.node = makeTile(entry);
  });
  shuffle(catalog);

  var weightSets = {};
  var layoutKey = "";
  var current = "all";
  var visible = [];
  var lightbox = createLightbox();

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      select(tab.getAttribute("data-cat"), "click");
    });
    tab.addEventListener("keydown", function (event) {
      onKey(event, tab.getAttribute("data-cat"));
    });
  });

  if (shuffleBtn) {
    shuffleBtn.addEventListener("click", function () {
      shuffle(catalog);
      weightSets = {};
      layoutKey = "";
      if (lightbox) lightbox.close();
      layout();
    });
  }

  var narrow = window.matchMedia("(max-width: 900px)");
  function setOrientation() {
    if (!catList) return;
    catList.setAttribute("aria-orientation", narrow.matches ? "horizontal" : "vertical");
  }
  setOrientation();
  if (typeof narrow.addEventListener === "function") narrow.addEventListener("change", setOrientation);
  else if (typeof narrow.addListener === "function") narrow.addListener(setOrientation);

  window.addEventListener("hashchange", function () {
    select(idFromHash(), "hash");
  });
  window.addEventListener("popstate", function () {
    select(idFromHash(), "hash");
  });

  select(idFromHash(), "init");

  if (typeof ResizeObserver === "function") {
    var observer = new ResizeObserver(function () { layout(); });
    observer.observe(root);
  } else {
    window.addEventListener("resize", layout);
  }

  function realPhotos() {
    var list = window.PHOTOS && Array.isArray(window.PHOTOS.photos) ? window.PHOTOS.photos : [];
    return list.filter(function (photo) {
      return photo && typeof photo.src === "string" && photo.src.length > 0;
    });
  }

  function aspectOf(photo) {
    var w = Number(photo.width);
    var h = Number(photo.height);
    if (w > 0 && h > 0) return w / h;
    return 3 / 2;
  }

  function normalizeCat(value) {
    var key = String(value || "").trim().toLowerCase();
    if (key === "fine art" || key === "fineart") key = "fine-art";
    if (key === "portrait") key = "portraits";
    return KNOWN[key] ? key : "";
  }

  function categoryList(photo) {
    var raw = photo.category;
    var list = typeof raw === "string" ? [raw] : (Array.isArray(raw) ? raw : []);
    var out = [];
    list.forEach(function (item) {
      var key = normalizeCat(item);
      if (key && out.indexOf(key) === -1) out.push(key);
    });
    return out;
  }

  function photoEntry(photo) {
    return {
      aspect: aspectOf(photo),
      alt: photo.alt || photo.title || "Photograph",
      title: photo.title || "",
      location: photo.location || "",
      src: photo.src,
      categories: categoryList(photo),
      label: "",
      preview: false
    };
  }

  function previewEntries() {
    var samples = [
      ["concert", "3:2", 3, 2],
      ["landscape", "21:9", 21, 9],
      ["fine-art", "4:5", 4, 5],
      ["portraits", "3:4", 3, 4],
      ["wedding", "2:3", 2, 3],
      ["instagram", "1:1", 1, 1],
      ["concert", "16:9", 16, 9],
      ["landscape", "3:4", 3, 4],
      ["fine-art", "2:3", 2, 3],
      ["portraits", "4:5", 4, 5],
      ["wedding", "3:2", 3, 2],
      ["instagram", "4:5", 4, 5],
      ["concert", "2:3", 2, 3],
      ["landscape", "16:9", 16, 9],
      ["fine-art", "1:1", 1, 1],
      ["portraits", "2:3", 2, 3],
      ["wedding", "4:5", 4, 5],
      ["instagram", "3:4", 3, 4],
      ["concert", "4:5", 4, 5],
      ["landscape", "3:2", 3, 2],
      ["fine-art", "3:2", 3, 2],
      ["portraits", "1:1", 1, 1],
      ["wedding", "16:9", 16, 9],
      ["instagram", "2:3", 2, 3]
    ];
    return samples.map(function (sample, index) {
      return {
        aspect: sample[2] / sample[3],
        alt: catLabel(sample[0]) + " " + sample[1],
        title: sample[1],
        location: "",
        src: "",
        categories: [sample[0]],
        label: sample[1],
        preview: true,
        tone: index % 6
      };
    });
  }

  function catById(id) {
    for (var i = 0; i < CATS.length; i++) {
      if (CATS[i].id === id) return CATS[i];
    }
    return CATS[0];
  }

  function catLabel(id) {
    return catById(id).label;
  }

  function idFromHash() {
    var raw = (location.hash || "").replace(/^#/, "");
    try { raw = decodeURIComponent(raw); } catch (err) { /* keep raw */ }
    for (var i = 0; i < CATS.length; i++) {
      if (CATS[i].hash && CATS[i].hash === raw) return CATS[i].id;
    }
    return "all";
  }

  function urlFor(cat) {
    var base = location.pathname + location.search;
    return cat.hash ? base + "#" + cat.hash : base;
  }

  function select(id, source) {
    var cat = catById(id);
    current = cat.id;
    tabs.forEach(function (tab) {
      var on = tab.getAttribute("data-cat") === cat.id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    var panel = document.getElementById("photo-wall");
    if (panel) panel.setAttribute("aria-labelledby", "cat-" + cat.id);
    if (source === "click" || source === "key") {
      var next = urlFor(cat);
      var here = location.pathname + location.search + location.hash;
      if (here !== next) history.pushState({ cat: cat.id }, "", next);
      if (lightbox) lightbox.close();
    }
    if (labelEl) labelEl.textContent = cat.label;
    if (igFeature) igFeature.hidden = cat.id !== "instagram";
    layoutKey = "";
    layout();
    if (source === "key") {
      var active = tabFor(cat.id);
      if (active && typeof active.focus === "function") active.focus();
    }
  }

  function tabFor(id) {
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute("data-cat") === id) return tabs[i];
    }
    return null;
  }

  function onKey(event, id) {
    var delta = 0;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") delta = 1;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") delta = -1;
    if (event.key === "Home") delta = "home";
    if (event.key === "End") delta = "end";
    if (!delta && event.key !== "Enter" && event.key !== " ") return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select(id, "key");
      return;
    }
    event.preventDefault();
    var index = 0;
    CATS.forEach(function (cat, i) { if (cat.id === id) index = i; });
    var nextIndex = index;
    if (delta === "home") nextIndex = 0;
    else if (delta === "end") nextIndex = CATS.length - 1;
    else nextIndex = (index + delta + CATS.length) % CATS.length;
    select(CATS[nextIndex].id, "key");
  }

  function filtered() {
    if (current === "all") return catalog.slice();
    return catalog.filter(function (entry) {
      return entry.categories.indexOf(current) !== -1;
    });
  }

  function columnCount(width) {
    if (width >= 760) return 4;
    if (width >= 460) return 2;
    return 1;
  }

  function columnWeights(count) {
    var base = count >= 4 ? [1.18, 0.86, 1.06, 0.90] : count === 3 ? [1.12, 0.86, 1.02] : count === 2 ? [1.14, 0.86] : [1];
    var copy = base.slice();
    shuffle(copy);
    return copy.map(function (weight) {
      var next = weight + (Math.random() - 0.5) * 0.08;
      if (next < 0.82) next = 0.82;
      if (next > 1.20) next = 1.20;
      return Math.round(next * 1000) / 1000;
    });
  }

  function weightsFor(count) {
    var key = String(count);
    if (!weightSets[key]) weightSets[key] = columnWeights(count);
    return weightSets[key];
  }

  function layout() {
    visible = filtered();
    var emptyLibrary = !catalog.length;
    if (pending) pending.hidden = !emptyLibrary;
    if (shuffleBtn) shuffleBtn.hidden = !visible.length;
    if (previewKicker) previewKicker.hidden = !(usingPreview && visible.length);
    if (!visible.length) {
      root.textContent = "";
      layoutKey = "empty";
      return;
    }

    var width = Math.round(root.clientWidth);
    if (!width) return;
    var count = columnCount(width);
    if (visible.length < count) count = visible.length;
    var weights = weightsFor(count);
    var key = [width, count, weights.join(","), visible.map(function (entry) { return entry.id; }).join(".")].join("|");
    if (key === layoutKey && root.childElementCount === count) return;
    layoutKey = key;
    paint(width, weights);
  }

  function paint(width, weights) {
    var count = weights.length;
    var sum = 0;
    weights.forEach(function (weight) { sum += weight; });
    var available = width - GAP * Math.max(0, count - 1);
    var colWidths = [];
    var used = 0;
    var i;
    for (i = 0; i < count; i++) {
      var colW = i === count - 1
        ? Math.max(1, Math.round(available - used))
        : Math.max(1, Math.round(available * (weights[i] / sum)));
      if (i < count - 1) used += colW;
      colWidths.push(colW);
    }

    var columns = [];
    var heights = [];
    for (i = 0; i < count; i++) {
      columns.push([]);
      heights.push(0);
    }

    visible.forEach(function (entry) {
      var shortest = 0;
      var c;
      for (c = 1; c < count; c++) {
        if (heights[c] < heights[shortest]) shortest = c;
      }
      var tileH = Math.max(1, Math.round(colWidths[shortest] / entry.aspect));
      if (columns[shortest].length) heights[shortest] += GAP;
      heights[shortest] += tileH;
      entry.node.style.height = tileH + "px";
      columns[shortest].push(entry.node);
    });

    root.textContent = "";
    columns.forEach(function (nodes, index) {
      var col = document.createElement("div");
      col.className = "mosaic-col";
      col.style.width = colWidths[index] + "px";
      col.style.flex = "0 0 " + colWidths[index] + "px";
      col.setAttribute("data-weight", String(weights[index]));
      nodes.forEach(function (node) { col.appendChild(node); });
      root.appendChild(col);
    });
  }

  function shuffle(list) {
    var i, j, tmp;
    for (i = list.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function makeTile(entry) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "tile";
    button.setAttribute("data-cat", entry.categories[0] || "");
    button.setAttribute("data-aspect", String(entry.aspect));
    button.setAttribute("aria-label", "Open " + entry.alt);

    if (entry.preview) {
      button.appendChild(previewSvg(entry, "tile"));
      var label = document.createElement("span");
      label.className = "tile-label";
      label.textContent = entry.label;
      button.appendChild(label);
    } else {
      var img = document.createElement("img");
      img.src = entry.src;
      img.alt = "";
      img.decoding = "async";
      img.loading = "lazy";
      button.appendChild(img);
      img.addEventListener("load", function () {
        if (!(img.naturalWidth > 0 && img.naturalHeight > 0)) return;
        var next = img.naturalWidth / img.naturalHeight;
        if (Math.abs(next - entry.aspect) > 0.01) {
          entry.aspect = next;
          button.setAttribute("data-aspect", String(next));
          layoutKey = "";
          layout();
        }
      });
    }

    button.addEventListener("click", function () {
      var index = visible.indexOf(entry);
      if (index >= 0) lightbox.open(index);
    });
    return button;
  }

  function previewSvg(entry, prefix) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    var id = prefix + "-" + entry.id + "-" + entry.tone;
    var defs = document.createElementNS(SVG_NS, "defs");
    var grad = document.createElementNS(SVG_NS, "linearGradient");
    grad.setAttribute("id", id);
    grad.setAttribute("x1", "0");
    grad.setAttribute("y1", "0");
    grad.setAttribute("x2", entry.tone % 2 === 0 ? "1" : "0.15");
    grad.setAttribute("y2", "1");
    var sets = [
      ["#141310", "#221e18", "#16140f"],
      ["#121416", "#1c2226", "#14181a"],
      ["#161410", "#262018", "#18150f"],
      ["#121614", "#1a2420", "#141816"],
      ["#16141a", "#221e28", "#18161c"],
      ["#171717", "#242424", "#121212"]
    ];
    var tones = sets[entry.tone % sets.length];
    ["0%", "58%", "100%"].forEach(function (offset, index) {
      var stop = document.createElementNS(SVG_NS, "stop");
      stop.setAttribute("offset", offset);
      stop.setAttribute("stop-color", tones[index]);
      grad.appendChild(stop);
    });
    defs.appendChild(grad);
    svg.appendChild(defs);
    var rect = document.createElementNS(SVG_NS, "rect");
    rect.setAttribute("width", "100");
    rect.setAttribute("height", "100");
    rect.setAttribute("fill", "url(#" + id + ")");
    svg.appendChild(rect);
    var hair = document.createElementNS(SVG_NS, "rect");
    hair.setAttribute("x", "2.2");
    hair.setAttribute("y", "2.2");
    hair.setAttribute("width", "95.6");
    hair.setAttribute("height", "95.6");
    hair.setAttribute("fill", "none");
    hair.setAttribute("stroke", "rgba(232,226,212,0.16)");
    hair.setAttribute("stroke-width", "0.35");
    svg.appendChild(hair);
    return svg;
  }

  function createLightbox() {
    var dialog = document.createElement("div");
    dialog.className = "lightbox";
    dialog.hidden = true;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "Photograph");

    var closeBtn = makeButton("lightbox-close", "Close", "Close");
    var prevBtn = makeButton("lightbox-prev", "Previous photograph", "\u2039");
    var nextBtn = makeButton("lightbox-next", "Next photograph", "\u203A");
    var stage = document.createElement("div");
    stage.className = "lightbox-stage";
    var figure = document.createElement("figure");
    figure.className = "lightbox-figure";
    var media = document.createElement("div");
    media.className = "lightbox-media";
    var caption = document.createElement("figcaption");
    caption.className = "lightbox-caption";
    figure.appendChild(media);
    figure.appendChild(caption);
    stage.appendChild(figure);
    dialog.appendChild(prevBtn);
    dialog.appendChild(nextBtn);
    dialog.appendChild(closeBtn);
    dialog.appendChild(stage);
    document.body.appendChild(dialog);

    var index = 0;
    var lastFocus = null;
    var active = false;

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function () { step(-1); });
    nextBtn.addEventListener("click", function () { step(1); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target === stage) close();
    });
    document.addEventListener("keydown", onDialogKey);

    return { open: openAt, close: close };

    function openAt(nextIndex) {
      if (!visible.length) return;
      index = nextIndex;
      lastFocus = document.activeElement;
      active = true;
      render();
      dialog.hidden = false;
      document.body.classList.add("lightbox-open");
      setInert(true);
      closeBtn.focus();
    }

    function close() {
      if (!active) return;
      active = false;
      dialog.hidden = true;
      document.body.classList.remove("lightbox-open");
      setInert(false);
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    function step(delta) {
      if (!active || visible.length < 2) return;
      index = (index + delta + visible.length) % visible.length;
      render();
    }

    function render() {
      var entry = visible[index];
      if (!entry) return;
      media.textContent = "";
      if (entry.preview) {
        var svg = previewSvg(entry, "view");
        svg.setAttribute("width", String(Math.round(1000 * entry.aspect)));
        svg.setAttribute("height", "1000");
        svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
        media.appendChild(svg);
      } else {
        var img = document.createElement("img");
        img.src = entry.src;
        img.alt = entry.alt;
        media.appendChild(img);
      }
      var parts = [];
      if (entry.preview && entry.categories[0]) parts.push(catLabel(entry.categories[0]));
      if (entry.title) parts.push(entry.title);
      if (entry.location) parts.push(entry.location);
      caption.textContent = parts.join(" \u2014 ");
      caption.hidden = !parts.length;
      var many = visible.length > 1;
      prevBtn.hidden = !many;
      nextBtn.hidden = !many;
      dialog.setAttribute("aria-label", entry.alt || "Photograph");
    }

    function onDialogKey(event) {
      if (!active) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "Tab") {
        var focusable = [prevBtn, nextBtn, closeBtn].filter(function (el) { return !el.hidden; });
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
  }

  function makeButton(className, label, text) {
    var el = document.createElement("button");
    el.type = "button";
    el.className = className;
    el.setAttribute("aria-label", label);
    el.textContent = text;
    return el;
  }

  function setInert(on) {
    [".skip", ".site-nav", ".page", ".site-footer"].forEach(function (selector) {
      var el = document.querySelector(selector);
      if (!el) return;
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }
})();
