/* Keep page padding clear of the fixed nav after the links wrap. */
(function () {
  "use strict";

  var nav = document.querySelector(".site-nav");
  if (!nav) return;

  function fit() {
    var height = nav.offsetHeight;
    if (height) document.documentElement.style.setProperty("--nav-h", height + "px");
  }

  fit();
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
