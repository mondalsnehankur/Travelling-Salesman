/* Same data as tracks.json, loadable from file:// pages. Edit both (or rebuild the single file). */
window.USER_TRACKS=[
 {
  "id": "travel",
  "file": "ilahi.mp3",
  "title": "Ilahi",
  "artist": "(user's own copy)",
  "personal": true,
  "gain": 0.96,
  "bpm": 130.6,
  "beat0": 0.42,
  "sections": {
   "intro": [0,55.17],
   "peak": [98.76,113.28],
   "ending": [113.28,152.64],
   "credits": [0,40.65]
  },
  "loudest": 105.51,
  "cues": [
   {"moment": "departure", "section": "intro", "fadeIn": 1.5},
   {"moment": "favourite", "section": "peak", "fadeIn": 0.8, "swell": 1.25},
   {"moment": "homecoming", "section": "ending", "backtime": true, "fadeOut": 3},
   {"moment": "credits", "section": "credits", "fadeIn": 1, "fadeOut": 3}
  ],
  "structure": "bar-aligned: 0–26.12 build-up; 14.53 s passes soft/full from 26.12 (full: 40.65, 69.70, 98.76, 127.81); real ending 142.34–152.64",
  "measured": {
   "duration": 152.64,
   "lufs": -17.7,
   "truePeak": -4.4,
   "afterGainLufs": -18.0,
   "sectionLufs": {"intro": -17.5, "peak": -16.6, "ending": -17.5, "credits": -17.9},
   "softPass": -20.1,
   "fullPass": -16.6,
   "how": "songAnalyze() in Chrome: decodeAudioData, BS.1770 K-weighting + gating, 4x true peak; loudest = loudest 1 s window inside peak",
   "date": "2026-12-11"
  }
 }
];
