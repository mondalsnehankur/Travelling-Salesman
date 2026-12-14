# Story Travel Planner: map for AI

An animated family story that teaches the travelling-salesman problem: Lucknow family → destination, a planner
with Brute Force / Greedy / Held–Karp DP, an Explain view, Mom's budget diary, a trip, and a cinematic Movie mode.
Open `index.html` directly (file:// works) or a single-file build.

## Hard rules
- **Classic `<script src>` only, in the order in index.html.** No ES modules: they break on file://. Files share
  globals: top-level `function`s and `const`/`let` are visible to later files. A file's *load-time* code may only use
  what earlier files declared. Calls inside functions/handlers are fine.
- Keep the CSS link order (base → story → planner → diary → moments → explain → ui). The cascade depends on it.
- `index-tsp-full.html` is the old TSP lecture: **do not touch**.
- **Never commit `dist/` or the personal song** (`assets/music/ilahi*.mp3`, gitignored). `dist-public/` is the
  public build without the song. Never download or embed a copyrighted song and never show lyrics.
- After any edit: `node --check` the JS you touched, then **rebuild with `node tools/build-single.mjs`**
  (→ `dist/index.html`, has the song) and `node tools/build-single.mjs --no-song` (→ `dist-public/index.html`).
  The target is < 20 MB; photos start at 1024 px JPEG q60 and step down only if over.

## Files (load order)
| File | Holds | Main globals / functions |
|---|---|---|
| `index.html` | markup only + `<link>`/`<script>` tags | HUD, story stage, planner, diary, explain, dialogs |
| `js/embed.js` | EMBED loader for the single-file build | `EMBED.has/blob/url/list`; build flags `TSP_SINGLE`, `EMBED_IDS`, `TSP_BUILD` |
| `assets/photos/credits.js`, `assets/music/tracks.js` | offline photo credits, user tracks | `PHOTO_CREDITS`, `USER_TRACKS` |
| `js/data.js` | rates, 108 home cities, 10 destinations, lookups | `RATES`, `fmINR`, `$`, `RM`, `INDIA_CITIES`, `PLACES`, `CHIP_KEYS`, `normalizePlace`, `lookupHomeCity`, `lookupDestination` |
| `js/audio.js` | audio graph, procedural music, SFX, **voices** | `AUDIO`, `THEME_SPECS`, `ensureAudioGraph`, `unlockAudio`, `syncAudioGains`, `setMusicDuck`, `setMusicTheme(id,{fadeIn,level})`, `startThemeTrack`, `stopMusic`, `themeForPlace`, `tone`, `noise`, `*Sfx`; `VOICES`, `speakLines`, `speakAs`, `voiceStop`, `voiceKeyFor`, `voiceSettingsMount` |
| `js/characters.js` | family characters, outfits, SVG vignettes | `CHAR_OUTFITS`, `OUTFITS`, `setOutfit`, `outfitForPlace`, `setTripOutfits`, `charSvg`, `buildVignetteSvg` |
| `js/algorithms.js` | TSP engine, intercity, budget | `buildDistMatrix`, `nnT` (greedy), `hk` (Held–Karp), `bfSolve`, `ALGO_META`, `runAllAlgorithms`, `computeIntercity`, `computeBudget` |
| `js/story.js` | story state, bubbles, choices, ambient house life | `STORY`, `APP`, `showSpeech(who,cls,text)`, `clearSpeech`, `showChoice`/`pickChoice`, `AMBIENT`, `setTimeOfDay` |
| `js/scenes.js` | scene SVGs and scene flow | `goScene(n)`, `scene0`…`scene6`, `scene9`, `submitStartForm`, intercity legs (`showIntercityLeg`) |
| `js/planner.js` | selection, Leaflet + SVG fallback map, solver animation, compare | `setActivePlace`, `selectSpot`, `planCore`, `finishPlanning`, `renderSidePanel`, `renderComparePanel`, `drawActiveRoute` |
| `js/diary.js` | Mom's handwritten budget diary | `openDiary`, `renderDiary`, `applyMomFix`, `openRatesDialog` |
| `js/trip.js` | simple map trip + fun-moment pop-ups | `tripState`, `startTrip`, `stopTrip`, `runTripLeg`, `showFunMoment` |
| `js/photos.js` | real photos: local → Wikipedia/Commons → SVG | `esc`, `PHOTO_LOCAL`, `localPhoto`, `getPhoto`, `photoNow`, `creditText`, `renderMemCollage` |
| `js/explain.js` | route diff, S7 hook (`scene70`), Explain view | `routeDiff`, `XP`, `startExplain`, `xpFramesFor`, `xpRender`, `xpStep`, `xpRenderCompare`, `xpExportSvg/Png` |
| `js/ui.js` | test hooks, events, keyboard, start-up | hooks below, `skipCurrentScene`, ends with `goScene(0)` |
| `assets/movie/movie.js` | Movie engine: travel-song cues, loudness, beds, SFX bus, camera/shots core | `SONG`, `songCue`, `songParams`, `MV`, `show`, `camTo`, `mvSay`, `bed`, `packSfx` |
| `assets/movie/movie-shots.js` | shot library, chapters, settings dialog | `S` (shots), `CHAPTERS`, `moviePlay/Skip/End/Pause`, `buildSettings`/`openSettings`, credits roll |

CSS: `css/base.css` (fonts, variables, HUD), `story.css`, `planner.css`, `diary.css`, `moments.css` (fun moments,
polaroids, photo cards, S7 card), `explain.css`, `ui.css` (animations, mobile ≤ 820px, Settings → Voices).
`assets/movie/movie.css` loads before them.

Other: `tools/build-single.mjs` (single-file build; CDN libs vendored in `tools/vendor/`, photo cache in
`tools/.cache/`), `tools/fetch-photos.mjs`, `assets/music/tracks.json` (song gain, sections, cues; keep
`tracks.js` in sync for file://), `assets/music/README.md`, `verification/`.

## Scenes (`APP.scene`, `goScene(n)`)
0 start card · 1 house afternoon · 2 kids + Mom (choice 1) · 3 evening passes · 4 Papa home (choice 2) ·
5 dinner (choice 3) · 6 laptop zoom · 65 intercity out · 7 planner · 70 S7 hook "which way?" · 72 budget diary ·
75 Explain view · 8 trip (Movie mode if enabled) · 85 intercity return · 9 back home / memories.

## Voices (Web Speech API, offline)
`VOICES` in `js/audio.js`: Papa (Rishi, pitch 0.8, rate 0.92), Mom (Veena, 1.05/0.98), Aarav (Rishi, 1.55/1.1),
Diya (Veena, 1.8/1.12). Pick order: offline voices first; named voice → en-IN of that gender → en-GB/en-US of that
gender → default voice (pitch/rate always kept). Speaker from the bubble class/label (`voiceKeyFor`); no speaker
→ Mom narrates. Spoken only when 🔊 Voice is on. Mute silences; Calm lowers volume. `voiceStop()` runs on scene
change, Skip, Esc and dialog close. Settings ⚙ → Voices saves overrides in localStorage `fv_voices_v1`.

## Audio & movie notes
- Graph: themes → `AUDIO.musicGain` → `duckGain` → master; SFX → `AUDIO.sfxGain` → master. Ducking is via
  `setMusicDuck`; the movie uses `mvDuck` (dialogue at 0.25).
- The travel song is cue-based theme music (departure/favourite/homecoming/credits). It never loops, only one music
  source plays at a time, and crossfades are 2 s. The homecoming is back-timed so the song's end lands on the door close.
- Packing-list shot: planning theme at half level → 2 s crossfade into the departure cue. Its paper, pen, tick and
  zip SFX follow the shot's own CSS animation events (`packSfxAttach`).

## Test hooks (Playwright / console)
`window.__story` (go, setChoices, pick, setTime, fps) · `__planner` (select, clear, setAlgo, setIntercity,
planSync, state) · `__explain` (open, tab, mode, next, prev, frames, state, exportSvg) · `__audio` (unlock,
setTheme, duck, toggleMute, state) · `__outfits` · `__movie` (state, log, shots, speed, skip, end, pause, jump,
setEnabled, credits, settings, cuePreview) · `__voices` (ready, picks, keyFor, say, last, log, stop).
Quick check: open `index.html`, then `__story.go(7)`, `__planner.planSync()`, `__planner.state().plan.cost`.
