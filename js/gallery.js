/* Justified photography gallery and fullscreen viewer.
   Reads window.PHOTOS. Photographs keep their aspect ratios and pack into
   flush rows with a 6px gap. An empty list shows the page note on the
   public site. localhost and ?preview=1 draw ratio tiles instead. */
(function () {
  "use strict";

  var GAP = 6;
  var SVG_NS = "http://www.w3.org/2000/svg";

  var isPreview = ["localhost", "127.0.0.1", ""].includes(location.hostname) || new URLSearchParams(location.search).get("preview") === "1";

  var root = document.querySelector("[data-gallery]");
  if (!root) return;

  var pending = document.querySelector("[data-gallery-pending]");
  var previewKicker = document.querySelector("[data-preview-kicker]");
  var photos = realPhotos();
  var usingPreview = !photos.length && isPreview;
  var entries = usingPreview ? previewEntries() : photos.map(photoEntry);
  var tiles = [];
  var lightbox = null;

  if (!entries.length) {
    if (pending) pending.hidden = false;
    return;
  }

  if (pending) pending.hidden = true;
  if (usingPreview && previewKicker) previewKicker.hidden = false;

  tiles = entries.map(function (entry, index) {
    return makeTile(entry, index);
  });

  layout();
  lightbox = createLightbox();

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

  function photoEntry(photo) {
    return {
      aspect: aspectOf(photo),
      alt: photo.alt || photo.title || "Photograph",
      title: photo.title || "",
      location: photo.location || "",
      src: photo.src,
      preview: false
    };
  }

  function previewEntries() {
    var ratios = [
      { label: "16:9", w: 16, h: 9 },
      { label: "3:2", w: 3, h: 2 },
      { label: "4:5", w: 4, h: 5 },
      { label: "21:9", w: 21, h: 9 },
      { label: "2:3", w: 2, h: 3 },
      { label: "1:1", w: 1, h: 1 }
    ];
    return ratios.map(function (ratio, index) {
      return {
        aspect: ratio.w / ratio.h,
        alt: "Preview ratio " + ratio.label,
        title: ratio.label,
        location: "",
        src: "",
        preview: true,
        label: ratio.label,
        tone: index
      };
    });
  }

  function makeTile(entry, index) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "tile";
    button.setAttribute("aria-label", entry.preview ? "Open preview ratio " + entry.label : "Open " + entry.alt);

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
          layout();
        }
      });
    }

    button.addEventListener("click", function () {
      if (lightbox) lightbox.open(index);
    });

    return { entry: entry, node: button };
  }

  function previewSvg(entry, prefix) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    var id = prefix + "-tone-" + entry.tone;
    var defs = document.createElementNS(SVG_NS, "defs");
    var grad = document.createElementNS(SVG_NS, "linearGradient");
    grad.setAttribute("id", id);
    var angle = entry.tone % 2 === 0;
    grad.setAttribute("x1", "0");
    grad.setAttribute("y1", "0");
    grad.setAttribute("x2", angle ? "1" : "0.2");
    grad.setAttribute("y2", "1");
    [[ "0%", tone(entry.tone, 0) ], [ "58%", tone(entry.tone, 1) ], [ "100%", tone(entry.tone, 2) ]].forEach(function (stop) {
      var el = document.createElementNS(SVG_NS, "stop");
      el.setAttribute("offset", stop[0]);
      el.setAttribute("stop-color", stop[1]);
      grad.appendChild(el);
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

  function tone(index, stop) {
    var sets = [
      ["#141310", "#221e18", "#16140f"],
      ["#121416", "#1c2226", "#14181a"],
      ["#161410", "#262018", "#18150f"],
      ["#121614", "#1a2420", "#141816"],
      ["#16141a", "#221e28", "#18161c"],
      ["#171717", "#242424", "#121212"]
    ];
    return sets[index % sets.length][stop];
  }

  function layout() {
    var width = root.clientWidth;
    if (!width || !tiles.length) return;

    var target = width >= 1000 ? 248 : width >= 700 ? 200 : 156;
    var rows = pack(tiles, width, target);
    root.textContent = "";

    rows.forEach(function (row, rowIndex) {
      var rowEl = document.createElement("div");
      rowEl.className = "gallery-row";
      var aspectSum = 0;
      row.forEach(function (tile) { aspectSum += tile.entry.aspect; });
      var gaps = GAP * Math.max(0, row.length - 1);
      var height = (width - gaps) / aspectSum;
      var last = rowIndex === rows.length - 1;
      var justify = !(last && row.length < tiles.length && height > target * 1.4);
      if (!justify) {
        height = Math.min(height, target);
        rowEl.classList.add("is-short");
      }

      var rowHeight = Math.max(1, Math.round(height));
      rowEl.style.height = rowHeight + "px";
      var available = justify ? width - gaps : 0;
      var used = 0;

      row.forEach(function (tile, index) {
        var tileWidth;
        if (!justify) {
          tileWidth = Math.max(1, Math.round(tile.entry.aspect * rowHeight));
        } else if (index === row.length - 1) {
          tileWidth = Math.max(1, Math.round(available - used));
        } else {
          tileWidth = Math.max(1, Math.round(available * (tile.entry.aspect / aspectSum)));
          used += tileWidth;
        }
        tile.node.style.flex = "0 0 auto";
        tile.node.style.width = tileWidth + "px";
        tile.node.style.height = "100%";
        rowEl.appendChild(tile.node);
      });
      root.appendChild(rowEl);
    });
  }

  function pack(list, width, target) {
    var rows = [];
    var row = [];
    list.forEach(function (tile) {
      var trial = row.concat([tile]);
      if (row.length && rowWidth(trial, target) > width + 1) {
        rows.push(row);
        row = [tile];
      } else {
        row.push(tile);
      }
    });
    if (row.length) rows.push(row);
    return rows;
  }

  function rowWidth(row, height) {
    var total = 0;
    row.forEach(function (tile, index) {
      if (index) total += GAP;
      total += tile.entry.aspect * height;
    });
    return total;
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
    document.addEventListener("keydown", onKey);

    return { open: openAt, close: close };

    function openAt(nextIndex) {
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
      if (!active || tiles.length < 2) return;
      index = (index + delta + tiles.length) % tiles.length;
      render();
    }

    function render() {
      var entry = tiles[index].entry;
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
      if (entry.title) parts.push(entry.title);
      if (entry.location) parts.push(entry.location);
      caption.textContent = parts.join(" \u2014 ");
      caption.hidden = !parts.length;

      var many = tiles.length > 1;
      prevBtn.hidden = !many;
      nextBtn.hidden = !many;
      dialog.setAttribute("aria-label", entry.preview ? "Preview ratio " + entry.label : (entry.alt || "Photograph"));
    }

    function onKey(event) {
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
        trap(event);
      }
    }

    function trap(event) {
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

  function makeButton(className, label, text) {
    var el = document.createElement("button");
    el.type = "button";
    el.className = className;
    el.setAttribute("aria-label", label);
    el.textContent = text;
    return el;
  }

  function setInert(on) {
    var selectors = [".skip", ".site-nav", ".page", ".site-footer"];
    selectors.forEach(function (selector) {
      var el = document.querySelector(selector);
      if (!el) return;
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }
})();
