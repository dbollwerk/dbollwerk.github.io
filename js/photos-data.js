/* Photography for /photography/
 *
 * Add each finished photograph here, and put the file in images/photography/.
 * width and height are the pixel size of the file. The wall keeps that
 * aspect ratio. category is one slug, or a list of them:
 * concert, landscape, fine-art, portraits, wedding, instagram.
 *
 *   {
 *     src: "/images/photography/ridge.jpg",
 *     width: 4500,
 *     height: 3000,
 *     alt: "What is in the frame",
 *     title: "Optional title",
 *     location: "Optional place",
 *     category: "landscape"
 *   }
 *
 * Leave `photos` empty until there is a real picture to publish.
 * On danbollwerk.com an empty list shows the category sidebar, a short note,
 * and the Instagram link. No sample tiles.
 * On localhost, or any URL with ?preview=1, an empty list shows sample tiles
 * so the masonry, categories, shuffle, and viewer can be checked.
 */
(function () {
  "use strict";

  window.PHOTOS = {
    photos: []
  };
})();
