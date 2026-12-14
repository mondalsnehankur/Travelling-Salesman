# Optional Custom Music Tracks

By default, **Our Family Vacation Planner** generates all background music and Indian-flavoured melodies procedurally using the Web Audio API (no copyrighted audio, works 100% offline).

If you want to supply your own **CC0 / Royalty-Free** MP3 or OGG tracks (for example from Pixabay Music or FreePD):

1. Place your `.mp3` / `.ogg` files inside `assets/music/`.
2. List them in BOTH `assets/music/tracks.json` (used over HTTP/HTTPS) and `assets/music/tracks.js` (`window.USER_TRACKS = [...]`, used when opening `index.html` directly via `file://`).
3. Format for each entry:

```json
[
  {
    "id": "home_afternoon",
    "file": "assets/music/happy-home.mp3",
    "title": "Sunny Afternoon",
    "artist": "Creator Name",
    "license": "CC0 / Pixabay License"
  }
]
```

## Supported Theme IDs (`id`)

| Theme ID | Used In |
| --- | --- |
| `home_afternoon` | Scenes S1–S2 |
| `time_passes` | Scene S3 (Sunset montage) |
| `dad_dinner` | Scenes S4–S5 |
| `planning` | Scene S7 Planner & Explain view |
| `travel_train` | Intercity Train leg |
| `travel_flight` | Intercity Flight leg |
| `travel_car` | Intercity Car / Local cab leg |
| `travel` | Movie mode theme music: a short clip played at cues (your own copy, see below) |
| `dest_beach` | Goa / Beach stops |
| `dest_rajasthan` | Jaipur / Udaipur stops |
| `dest_kerala` | Kerala / Backwater stops |
| `dest_hills` | Manali / Kashmir / Snow stops |
| `dest_temple` | Varanasi / Temple stops |
| `dest_monument` | Agra / Monument stops |
| `dest_city` | Mumbai / Delhi / Urban stops |
| `dest_fallback` | Other destinations |
| `night_lullaby` | Scene S9 Back Home night lullaby |

Credits listed in `tracks.json` / `tracks.js` appear automatically in the app's **Credits** dialog.

## 🎬 Travel song for Movie mode (your own copy)

> **Personal tracks are for local/classroom playback only; don't commit them.**
> `assets/music/ilahi.mp3` (and any file named `*.personal.*` or placed in `assets/music/personal/`) is listed in `.gitignore`, and so is `dist/` (the single-file build carries the song).

The cinematic trip (Movie mode, ⚙ Settings) uses a short clip you supply yourself as **cue-based theme music**: it plays at a few key moments and is never looped. Between cues, the app's procedural theme for the moment plays (train/flight/road-trip, destination, lullaby), with 2 s crossfades, so only one music source is heard at a time. The app never downloads, uploads or displays lyrics of any song.

1. Put your own copy at `assets/music/ilahi.mp3` (or build `dist/index.html`, which embeds it).
2. The `travel` entry in `tracks.json` (and the same data in `tracks.js` for `file://`) controls it. The numbers were measured from the clip in Chrome (`songAnalyze()` in `assets/movie/movie.js`):

| Field | Meaning |
| --- | --- |
| `file` | File name inside `assets/music/` (a relative path; web URLs are refused, so it is never fetched from the network) |
| `gain` | Level so the song sits at about −18 LUFS (the 152.64 s extended version measures −17.7 LUFS, true peak −4.4 dBTP → 0.96). A limiter (−3 dB, 12:1, fast attack) follows it as a safety net |
| `sections` | Named `[start, end]` seconds on bar boundaries: `intro` 0–55.17 (build-up + first soft/full pass), `peak` 98.76–113.28 (a full pass), `ending` 113.28–152.64 (soft, full, real ending), `credits` 0–40.65. Each in-movie cue uses a different part, so nothing repeats during the trip |
| `loudest` | Start of the loudest second inside `peak` (105.51 s): lands on the favourite moment's push-in |
| `bpm`, `beat0` | Tempo and first beat for beat-synced cuts (130.6 BPM, measured) |
| `cues` | The moments (editable): `departure` → `intro`, `favourite` → `peak` (swell ×1.25), `homecoming` → `ending` (`backtime`: 152.64 lands exactly on the front door closing; with less time, it starts later inside the section), `credits` → `credits` (3 s fade-out if the credits end first) |
| `measured` | What the measurement found. `duration` also tells the app which file the numbers belong to: a file of a different length is re-measured at runtime |
| `personal` | Marks a track you must not commit |

If you swap in a different file (its length differs from `measured.duration` by more than 0.5 s), the app re-measures that file when it is first played and uses the new gain, sections and loudest second instead of the stored ones (served over http, in a single-file build, or picked in Settings; a plain `file://` page cannot read the bytes and keeps the stored sections, clipped to the file). To make new numbers permanent, copy them from Settings ⚙ → 🎵 into `tracks.json` and `tracks.js`. For a long song, a shorter `full` section (one phrase of about 30 s) suits the cues better.

Each cue has `section`, and optionally `fadeIn`, `fadeOut` (s), `swell` (level multiplier) and `backtime`. Settings ⚙ → 🎵 lists the cues with an on/off switch and a ▶ preview each.

If the file is missing, the movie uses the procedural themes throughout, and Settings shows **🎵 Add your travel song** with a file picker that plays a chosen local file for the current session only (object URL, never uploaded). A picked file is measured the same way and uses the same cues.

Opened straight from disk (`file://`), the browser does not let Web Audio read a plain local file, so the source version plays it through the audio element instead (cues, fades and ducking still work; no limiter). The single-file build plays its embedded copy from a `blob:` URL, so the full Web Audio chain works on `file://` too.
