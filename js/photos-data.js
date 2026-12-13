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
 * `photos` is what danbollwerk.com publishes. It currently holds the approved
 * @d_bollwerk stills. An empty list shows the category sidebar, a short note,
 * and the Instagram link. No sample tiles.
 * On localhost, or any URL with ?preview=1, an empty list shows sample tiles
 * so the masonry, categories, shuffle, and viewer can be checked.
 */
(function () {
  "use strict";

  window.PHOTOS = {
    photos: [
      {
        src: "/images/photography/instagram/ig-02.jpg",
        width: 640,
        height: 640,
        alt: "Dual-sport motorcycle and helmet overlooking mountain pass",
        category: ["instagram"]
      },
      {
        src: "/images/photography/instagram/ig-03.jpg",
        width: 640,
        height: 640,
        alt: "Full moon glowing through misty evergreen silhouettes",
        category: ["instagram", "landscape", "fine-art"]
      },
      {
        src: "/images/photography/instagram/ig-04.jpg",
        width: 640,
        height: 640,
        alt: "Rider with yellow dual-sport motorcycle on high mountain trail",
        category: ["instagram"]
      },
      {
        src: "/images/photography/instagram/ig-05.jpg",
        width: 640,
        height: 640,
        alt: "Concrete dam overlooking red rock canyon river",
        category: ["instagram", "landscape"]
      },
      {
        src: "/images/photography/instagram/ig-06.jpg",
        width: 640,
        height: 640,
        alt: "Morning dew drops suspended on a spiderweb in brush",
        category: ["instagram", "fine-art"]
      },
      {
        src: "/images/photography/instagram/ig-08.jpg",
        width: 640,
        height: 640,
        alt: "Misty winter river flowing past snow-dusted banks",
        category: ["instagram", "landscape"]
      },
      {
        src: "/images/photography/instagram/ig-09.jpg",
        width: 640,
        height: 640,
        alt: "Black-and-white study of jagged desert rock formations",
        category: ["instagram", "landscape", "fine-art"]
      },
      {
        src: "/images/photography/instagram/ig-10.jpg",
        width: 640,
        height: 640,
        alt: "Weathered red sandstone hoodoo at golden hour",
        category: ["instagram", "landscape"]
      },
      {
        src: "/images/photography/instagram/ig-11.jpg",
        width: 640,
        height: 640,
        alt: "Dusk horizon glowing over coastal hills and ocean",
        category: ["instagram", "landscape"]
      }
    ]
  };
})();
