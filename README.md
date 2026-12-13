# Dan Bollwerk

Static portfolio for GitHub Pages. No build step. Edit the files and push.

## Pages

| Page | Path |
| --- | --- |
| Reel | `/` |
| Film | `/film/` |
| Commercial | `/commercial/` |
| Lab | `/lab/` |
| Photography | `/photography/` |

Shared styles live in `css/styles.css`. Reel behavior lives in `js/reel-player.js`. The photo gallery lives in `js/gallery.js`.

Body copy, shot descriptions, and Lab write-ups use the system sans. Page titles use Cormorant Garamond. IBM Plex Mono is only for timecodes, kickers, metadata labels, and tool or status tags.

## Reels and shot breakdowns

Edit `js/reels-data.js` only. You do not need to change the HTML to swap a Vimeo id or paste timecodes.

- `featured` — home page player
- `film` — `/film/`
- `commercial` — `/commercial/`

Each reel has:

- `vimeoId` — the number from the Vimeo URL
- `label` — name shown on the player
- `note` — one line under the page title (Film and Commercial)
- `shots` — the breakdown

Home and Film currently share the previs reel `1166152361` and the same `previewShots` array. When the new Film cut is ready, set `film.vimeoId` and give `film.shots` its own array. Leave `previewShots` alone if the home page should keep the current reel.

Commercial is the 2015 archive reel `131703170`.

### A shot

```js
{
  label: "Shot name",
  startSeconds: 75.5,   // 1:15.5  →  minutes * 60 + seconds
  endSeconds: 90,       // exclusive; the next shot usually starts here
  role: "What Dan did on this shot",
  tools: "Tools used"
}
```

The live readout listens to playhead, seek, and pause. Clicking a row seeks the player to `startSeconds`. The sheet prints whole seconds; the seek uses the exact value.

`previewShots` and `commercialPreviewShots` are 15-second blocks tagged `isPlaceholder: true`. They render only on localhost, 127.0.0.1, or any URL with `?preview=1`. On danbollwerk.com the breakdown bar and sheet stay off the page until a reel's `shots` array has real rows without that flag. Replace a preview array with real shots. Do not leave invented film titles, clients, studios, or descriptions in the list.

## Film and commercial credits

The cards in `film/index.html` and `commercial/index.html` are verified resume credits. Edit a card only when the credit itself changes.

To add a still, put the file in `img/` and place it in the card:

```html
<img src="/img/your-file.jpg" alt="Short description of the still">
```

## Agent-ready layer

These files are for search engines, AI crawlers, and recruiters. Keep them in step with the pages when a reel id or a credit changes.

| File | What it is |
| --- | --- |
| `llms.txt` | Short Markdown overview |
| `llms-full.txt` | Full verified credits and Lab notes |
| `profile.json` | Structured profile, skills, reels, credits, Lab |
| `robots.txt` | Allows crawlers and points at `llms.txt` |
| `sitemap.xml` | Page and discovery URLs |

Every HTML page links `profile.json` and `llms.txt`, and includes Person JSON-LD. Reel pages also include a VideoObject for the embedded Vimeo id. Footer links: email `danbollwerk@gmail.com`, LinkedIn, Instagram (`https://www.instagram.com/d_bollwerk/`, `@d_bollwerk`), IMDb (`https://www.imdb.com/name/nm5634012/`), Vimeo.

When you change a credit, update the card, `profile.json`, and `llms-full.txt` together. When you swap a Vimeo id, update `js/reels-data.js`, `profile.json`, the VideoObject on that page, and the reel links in both `llms` files. The only email in these files is `danbollwerk@gmail.com`.

## Lab

Edit the list button and the matching article in `lab/index.html`. Each project has a hash so it can be linked directly:

- `#bgp-artgen`
- `#gis-gaea`
- `#unreal-studies`
- `#ai-experiments`

Keep the status as one of: `In Progress`, `Study`, `Planned` (classes `status-progress`, `status-study`, `status-planned`). The list kicker is the short tool line. The detail article holds the summary, scope notes, and tool tags. `js/lab.js` switches the visible project.

The 16:9 frame (`data-media-frame`) is shown when it contains an `img`, `video`, or `iframe`, and on localhost or `?preview=1`. The public site leaves the frame out until that media is there. Put the file in `img/` and drop it inside the frame:

```html
<div class="media-slot lab-frame" data-media-frame>
  <img src="/img/your-file.jpg" alt="Short description">
</div>
```

## Photography

Edit `js/photos-data.js`. Put image files in `images/photography/`.

```js
{
  src: "/images/photography/ridge.jpg",
  width: 4500,          // pixel size of the file
  height: 3000,
  alt: "What is in the frame",
  title: "Optional title",
  location: "Optional place",
  category: "landscape" // concert, landscape, fine-art, portraits, wedding, instagram
  // category: ["landscape", "fine-art"]  also works
}
```

The wall is a shortest-column masonry. Wide screens use four columns with uneven widths, tablets two, and a narrow phone one. Gaps are 8px. Photos keep their real aspect ratio. The order is shuffled on each load. Shuffle builds a new order and a new set of column widths. The sidebar filters to All, Concert, Landscape, Fine Art, Portraits, Wedding, or Instagram, and writes that choice into the URL hash. The fullscreen viewer (previous, next, Escape) steps through the photos currently on screen.

`photos` currently lists the approved `@d_bollwerk` stills in `images/photography/instagram/`. Add the next finished picture the same way. If `photos` is empty, the public page keeps the sidebar, the short note, and `@d_bollwerk`. On localhost, or `?preview=1`, an empty list shows about twenty sample tiles across the five categories so the masonry, filter, shuffle, and viewer can be checked.

## Local preview

From the repository root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/`, `/film/`, `/commercial/`, `/lab/`, and `/photography/`. Localhost shows preview breakdowns and Lab frames. Photography shows the pictures in `js/photos-data.js` on every host. An empty photo list, on localhost or `?preview=1`, shows sample tiles instead. Add `?preview=1` on any host to force preview breakdowns and Lab frames. Any other hostname, including danbollwerk.com, hides unfinished shot breakdowns and empty Lab frames.
