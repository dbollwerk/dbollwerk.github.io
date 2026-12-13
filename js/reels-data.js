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
 *   Replace the placeholder objects in `shots` with one object per shot:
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
 *   Until a shot is real, keep the "Placeholder Shot" label. Do not invent
 *   film titles, clients, studios, or shot descriptions.
 *   Film and commercial CREDIT CARDS are separate from these rows. Leave
 *   every shot here as a placeholder until Dan supplies real timestamps.
 *
 * SHARED CUT
 *   Home and Film currently play the same previs reel and share `previsShots`.
 *   When the new Film cut is ready, give `film` its own vimeoId and replace
 *   `film.shots` with a new array. Leave `previsShots` in place if Home
 *   should keep the current reel.
 */
(function () {
  "use strict";

  function placeholderShot(number, startSeconds, endSeconds) {
    var id = number < 10 ? "0" + number : String(number);
    return {
      label: "Placeholder Shot " + id + " — Replace with real breakdown",
      startSeconds: startSeconds,
      endSeconds: endSeconds,
      role: "Placeholder — replace with what Dan did on this shot",
      tools: "Placeholder — replace with tools used"
    };
  }

  /* Even 15-second placeholder blocks so play, pause, and scrub can be tried
     before a real lineup exists. Ranges are exclusive at the end:
       0:00–0:15, 0:15–0:30, 0:30–0:45, 0:45–1:00,
       1:00–1:15, 1:15–1:30, 1:30–1:45, 1:45–2:00.
     Replace a whole array with real shots. Do not invent titles. */
  function placeholderGrid(stepSeconds, count) {
    var shots = [];
    var i;
    for (i = 0; i < count; i++) {
      shots.push(placeholderShot(i + 1, i * stepSeconds, (i + 1) * stepSeconds));
    }
    return shots;
  }

  /* Current previs / film reel. Home and /film/ share this list. */
  var previsShots = placeholderGrid(15, 8);

  /* 2015 commercial archive. Separate copy of the same placeholder grid. */
  var commercialShots = placeholderGrid(15, 8);

  window.REELS = {
    featured: {
      vimeoId: "1166152361",
      label: "Featured Demo Reel",
      note: "",
      shots: previsShots
    },
    film: {
      vimeoId: "1166152361",
      label: "Film Reel",
      note: "A new Film reel cut is in progress. This player shows the current previs reel.",
      shots: previsShots
    },
    commercial: {
      vimeoId: "131703170",
      label: "2015 Commercial Reel",
      note: "2015 archive commercial reel, shown while a new cut is prepared.",
      shots: commercialShots
    }
  };
})();
