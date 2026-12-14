# Our Family Vacation Planner (Story Travel Planner)

The editable source is `index.html` (markup) + `css/` + `js/` (classic scripts, loaded in order) + `assets/`; `CLAUDE.md` maps which file holds what. Open `index.html` in Chrome (or serve the folder with `python3 -m http.server`).

## One self-contained file

Open or share dist/index.html. Rebuild after edits with `node tools/build-single.mjs`. dist/ contains a personal song: don't publish it.

- `node tools/build-single.mjs --no-song` builds the same file without the song, for a public version.
- The build inlines all local CSS/JS, Leaflet 1.9.4 and GSAP 3.12.5 (downloaded once into `tools/vendor/`), the Kalam fonts, every destination photo (re-compressed with macOS `sips` into `tools/.cache/photos/`, starting at 1024 px JPEG q60) and the travel song. It prints a size report and keeps the file under 20 MB (decimal) by lowering photo quality, then size, only if needed. `--no-song` writes `dist-public/index.html`.
- Online, the single file still uses live map tiles and Wikipedia/Overpass for places that are not built in. Offline, it uses the same fallbacks as the source (drawn map, illustrated vignettes).
- Needs Node ≥ 18 and macOS (`sips`); no npm packages.

## Travel song

See `assets/music/README.md`. Personal tracks are for local/classroom playback only; don't commit them.
