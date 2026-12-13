# Dan Bollwerk

Static portfolio for GitHub Pages. No build step. Edit the files and push.

## Pages

| Page | Path |
| --- | --- |
| Reel | `/` |
| Film | `/film/` |
| Commercial | `/commercial/` |
| Lab | `/lab/` |

Shared styles live in `css/styles.css`. Reel behavior lives in `js/reel-player.js`.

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

Home and Film currently share the previs reel `1166152361` and the same `previsShots` array. When the new Film cut is ready, set `film.vimeoId` and give `film.shots` its own array. Leave `previsShots` alone if the home page should keep the current reel.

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

Placeholder rows are labeled `Placeholder Shot NN — Replace with real breakdown` so the UI can be tried before a real lineup exists. Replace them with real shots. Do not leave invented film titles, clients, studios, or descriptions in the list.

## Film and commercial credits

The cards in `film/index.html` and `commercial/index.html` are verified resume credits. Edit a card only when the credit itself changes. The shot rows above those cards stay placeholders in `js/reels-data.js` until real timecodes exist.

To add a still, put the file in `img/` and replace the "Still / clip" line with:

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

Every HTML page links `profile.json` and `llms.txt`, and includes Person JSON-LD. Reel pages also include a VideoObject for the embedded Vimeo id. Footer links: email `dan@danbollwerk.com`, LinkedIn, IMDb (`https://www.imdb.com/name/nm5634012/`), Vimeo.

When you change a credit, update the card, `profile.json`, and `llms-full.txt` together. When you swap a Vimeo id, update `js/reels-data.js`, `profile.json`, the VideoObject on that page, and the reel links in both `llms` files. The only email in these files is `dan@danbollwerk.com`.

## Lab

Edit the list button and the matching article in `lab/index.html`. Each project has a hash so it can be linked directly:

- `#bgp-artgen`
- `#gis-gaea`
- `#unreal-studies`
- `#ai-experiments`

Keep the status as one of: `In Progress`, `Study`, `Planned` (classes `status-progress`, `status-study`, `status-planned`). The list kicker is the short tool line. The detail article holds the summary, the 16:9 frame, scope notes, and tool tags. `js/lab.js` only switches the visible project. Replace the frame text with a still, video, or embed when you have one.

## Local preview

From the repository root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/`, `/film/`, `/commercial/`, and `/lab/`.
