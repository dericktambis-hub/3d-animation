# QA Report — Maple Street (Ricks Clips 3D Animation)

| Gate | Status | Evidence | Notes |
|---|---|---|---|
| **G0** Inventory | **PASS** | `production/transcript.json`, `production/shots.json`, `production/assets.json` | Final VO verified (`60.03s`, mono 44.1kHz MP3); word-level timestamps extracted via local `faster-whisper`; `ffmpeg` 6.1.1, Three.js, Playwright + Chromium WebGL verified. |
| **G1** Style proof | **PASS** | `production/qa/g1_v2/g1_01_aerial_jam.png` .. `g1_05_van_glide.png` | Fixed rooftop occlusion, café patio camera framing, blind-corner angle, driver cab seating height, neck joint overlap, and blank corner building walls. |
| **G2** Motion proof | **PASS** | `production/qa/g2_v2/g2_01_t31.0.png`, `g2_06_t37.0.png` | Verified Leo walk cycle with prop, bush tie-back, and kneeling chalk draw. Fixed blue sedan occluding Shot 5 chalk camera. |
| **G3** 10s Preview (`29.4s–39.4s`) | **PASS** | `production/previews/preview_29.4_39.4_v1.mp4`, `production/qa/prev_01_start.png` .. `prev_03_chalk.png` | `media_check.py`: `passed: true`, `1080x1920`, `30fps`, `300` frames, `10.000s`, H.264/AAC, `errors: []`. Explicitly approved by user (`approval.py verify`: `ok: true`). |
| **G4** Full render (`60.03s`) | **PASS** | `production/final/maple_street_ricks_clips_final.mp4`, `production/qa/final/f01_t03_aerial.png` .. `f05_t58_finale.png` | `1,801` rendered frames encoded cleanly into `30 MB` H.264/AAC MP4 (`1080x1920`, `30 fps`, `60.029s` exact, `errors: []`). Visual spot-check verified across all major shots (aerial jam, Leo at café, corner deadlock, van clearing chalk line, wide crane finale). Minor cosmetic note from approved preview remains (`t=35.2s` leaf tip briefly overlaps Leo's ear while tying bush). |
