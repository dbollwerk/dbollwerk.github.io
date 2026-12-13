/* Photography for /photography/
 *
 * Add each finished photograph here, and put the file in images/photography/.
 * The gallery keeps the file's real aspect ratio. width and height are the
 * pixel size of the file so the rows can pack before the image loads.
 *
 *   {
 *     src: "/images/photography/ridge.jpg",
 *     width: 4500,
 *     height: 3000,
 *     alt: "What is in the frame",
 *     title: "Optional title",
 *     location: "Optional place"
 *   }
 *
 * Leave `photos` empty until there is a real picture to publish.
 * On danbollwerk.com an empty list shows only the page note.
 * On localhost, or any URL with ?preview=1, an empty list shows ratio tiles
 * so the justified rows can be checked.
 */
(function () {
  "use strict";

  window.PHOTOS = {
    photos: []
  };
})();
