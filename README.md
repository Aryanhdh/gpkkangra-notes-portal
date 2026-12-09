# GP Kangra Notes

A student-run notes portal for **Government Polytechnic Kangra** — semester-wise
notes, syllabus and practical files for every diploma branch.

Live site: <https://aryanhdh.github.io/gpkkangra-notes-portal/>

Not an official college website. For admissions, results and notices, see
[gpkangra.edu.in](https://www.gpkangra.edu.in).

---

## How this site works

Everything you see on the site is rendered from **one file**:
[`data/catalog.json`](data/catalog.json).

There is no build step, no framework and no `node_modules`. The HTML pages are
templates; the catalog supplies the content. That means **adding notes never
requires touching HTML**.

```
index.html              Home — hero, department grid, college info
browse.html             ?dept=ce        → semester grid
                        ?dept=ce&sem=3  → subject grid
subject.html            ?dept=ce&sem=3&sub=dsa → the files for one subject
about.html              About the college
contribute.html         How to add notes
404.html                Not found

data/catalog.json       ← single source of truth
assets/css/app.css      Design system (tokens, components, light + dark)
assets/js/app.js        Rendering, routing, search, theme, service worker
assets/img/             Icons, social card, campus photo
tools/build-sitemap.py  Regenerates sitemap.xml from the catalog
manifest.webmanifest    PWA manifest
sw.js                   Offline caching
```

---

## Adding notes

### Add a file to a subject that already exists

Find the subject in `data/catalog.json` and append to its `resources` array:

```json
{
  "type": "notes",
  "label": "Unit 3 Notes",
  "host": "mega",
  "url": "https://mega.nz/file/..."
}
```

| Field   | Meaning |
| ------- | ------- |
| `type`  | `notes`, `syllabus`, `practical` or `paper` — picks the icon and colour |
| `label` | What students see in the list |
| `host`  | Where it is hosted, e.g. `mega`. Shown as "Opens on MEGA" |
| `url`   | Public download link |

### Add a new subject

Append to the relevant semester's `subjects` array:

```json
{
  "id": "mpmc",
  "name": "Microprocessors and Microcontrollers",
  "code": "MPMC",
  "resources": []
}
```

`id` becomes part of the URL, so keep it short and lowercase. An empty
`resources` array is fine — the subject shows as listed but not yet filled in.

### Add a department

Append to `departments`. Each needs `id`, `name`, `short`, `icon`, `intake`,
`duration`, `blurb` and six `semesters`. Valid `icon` values are the keys of
`ICONS` in [`assets/js/app.js`](assets/js/app.js): `cpu`, `bolt`, `wave`,
`gear`, `gauge`, `book`.

### After editing

```bash
python tools/build-sitemap.py
```

Then commit. The site picks up the change on the next load.

---

## Running locally

Use a local server — opening the files directly with `file://` will not work,
because the pages fetch `catalog.json`.

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

---

## Features

- **Data-driven** — 5 departments × 6 semesters from one JSON file
- **Search** — press <kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd> anywhere
- **Dark mode** — follows the system setting, remembers your choice
- **Works offline** — service worker caches the shell and catalog
- **Installable** — add to home screen on Android and iOS
- **Accessible** — keyboard navigable, semantic landmarks, skip link
- **Honest empty states** — semesters with no notes say so instead of 404ing

## Browser support

Modern evergreen browsers. Search uses `<dialog>`; where that is unavailable
the search button falls back to the browse page.

---

## Deployment

Deployed as a GitHub Pages project site at `/gpkkangra-notes-portal/`.

Two places assume that path — update both if you move to a custom domain or a
different repository name:

- `404.html` uses absolute `/gpkkangra-notes-portal/…` paths, because GitHub Pages serves it
  from arbitrary URLs where relative paths would break.
- `BASE` in `tools/build-sitemap.py`, plus the `canonical`/`og:url` tags and
  `robots.txt`.

Every other page uses relative paths and works from any location.

### After changing CSS or JS

`sw.js` caches the app shell, so a returning visitor sees updated CSS/JS on
their *second* load. When you change a shell file, bump `CACHE` in
[`sw.js`](sw.js) (`gpk-notes-v2` → `v3`) — the old cache is deleted on activate
and everyone picks the change up immediately.

Catalog edits do **not** need this: `catalog.json` is fetched network-first, so
new notes appear right away.

## Credits

Built by Aryan Kumar ([@Aryanhdh](https://github.com/Aryanhdh)) and Pravjeet
([@Pravjeet](https://github.com/Pravjeet)), students of Government Polytechnic
Kangra.

## Licence

Code is under the repository [LICENSE](LICENSE). Study material linked from this
site belongs to its original authors and is collected for educational use. To
have something removed, open an issue.
