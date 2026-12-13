/* Reel configuration for danbollwerk.com
 *
 * This is the only file you need to edit to change a Vimeo reel or its
 * shot breakdown. The pages read it on load. You do not need to touch
 * the HTML to swap an ID or paste new timecodes.
 *
 * SWAP A REEL
 *   1. Upload the cut to Vimeo.
 *   2. Copy the numeric id from the URL (vimeo.com/123456789 → "123456789").
 *   3. Set that reel's vimeoId:
 *        featured    → home page (/)
 *        film        → /film/
 *        commercial  → /commercial/
 *
 * PASTE A REAL BREAKDOWN
 *   Replace `previewShots` (or `commercialPreviewShots`) with one object per shot:
 *
 *     {
 *       label: "Shot name",                         // real title only
 *       startSeconds: 75.5,                         // 1:15.5 — minutes * 60 + seconds
 *       endSeconds: 90,                             // exclusive. Next shot usually starts here.
 *       role: "What Dan did on this shot",
 *       tools: "Tools used"
 *     }
 *
 *   Shots can be listed in any order. Keep ranges from overlapping.
 *   The sheet prints whole seconds; the player seeks to the exact startSeconds.
 *   Do not invent film titles, clients, studios, or shot descriptions.
 *
 * PREVIEW VS LIVE
 *   Rows tagged isPlaceholder are preview-only. They render on localhost,
 *   127.0.0.1, and any URL with ?preview=1, as 15-second blocks for testing
 *   play, pause, scrub, and seek.
 *   On danbollwerk.com they are left out of the page. If a reel has no real
 *   shots yet, the live breakdown bar and the sheet are omitted and the
 *   Vimeo player stands alone. As soon as a reel's shots array contains
 *   real rows (no isPlaceholder flag), that page shows the breakdown.
 *
 * SHARED CUT
 *   Home and Film currently play the same previs reel and share `previewShots`.
 *   When the new Film cut is ready, give `film` its own vimeoId and replace
 *   `film.shots` with a new array. Leave `previewShots` in place if Home
 *   should keep the current reel.
 */
(function () {
  "use strict";

  function previewShot(number, startSeconds, endSeconds) {
    var id = number < 10 ? "0" + number : String(number);
    return {
      label: "Placeholder Shot " + id + " — Replace with real breakdown",
      startSeconds: startSeconds,
      endSeconds: endSeconds,
      role: "Placeholder — replace with what Dan did on this shot",
      tools: "Placeholder — replace with tools used",
      isPlaceholder: true
    };
  }

  /* Even 15-second blocks so play, pause, and scrub can be tried before a
     real lineup exists. Ranges are exclusive at the end:
       0:00–0:15, 0:15–0:30, 0:30–0:45, 0:45–1:00,
       1:00–1:15, 1:15–1:30, 1:30–1:45, 1:45–2:00.
     Replace a whole array with real shots. Do not invent titles. */
  function previewGrid(stepSeconds, count) {
    var shots = [];
    var i;
    for (i = 0; i < count; i++) {
      shots.push(previewShot(i + 1, i * stepSeconds, (i + 1) * stepSeconds));
    }
    return shots;
  }

  /* Current previs / film reel. Home and /film/ share this list. */
  var previewShots = previewGrid(15, 8);

  /* 2015 commercial archive. Separate copy of the same preview grid. */
  var commercialPreviewShots = previewGrid(15, 8);

  window.REELS = {
    featured: {
      vimeoId: "1166152361",
      label: "Featured Demo Reel",
      note: "",
      shots: previewShots
    },
    film: {
      vimeoId: "1166152361",
      label: "Film Reel",
      note: "A new Film reel cut is in progress. This player shows the current previs reel.",
      shots: previewShots
    },
    commercial: {
      vimeoId: "131703170",
      label: "2015 Commercial Reel",
      note: "2015 archive commercial reel, shown while a new cut is prepared.",
      shots: commercialPreviewShots
    }
  };
})();
