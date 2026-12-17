# The Records, the Numbers — Documentary Sequence

An 18.65-second minimalist investigative motion-graphics film
(records → a stranger → contenders → "Who really had the most money?"),
built as a React + SVG animation that renders from a single time value.

## ▶️ Watch the video

**[`minimalist-investigative-motion-graphics.mp4`](minimalist-investigative-motion-graphics.mp4)**
— in the root of this repo. Just download it and play it anywhere.

| | |
|---|---|
| Format | MP4 (H.264 High profile, yuv420p) + AAC stereo |
| Resolution / frame rate | 1920 × 1080, 60 fps |
| Duration | 18.65 s (1,119 frames) |
| Size | ~1.3 MB |

The soundtrack is quiet by design — the original browser version plays
subtle synthesized ticks/traces under a voiceover (see `src/film/audio.ts`);
the MP4 recreates those exact cues. Turn the volume up a little.

## Run the interactive version

```bash
npm install
npm run dev
```

Opens the film in the browser with play/pause, a seek bar and a sound
toggle. Add `?t=SECONDS` to the URL to open it paused at that moment
(e.g. `/?t=9`).

## Re-render the MP4 from source

The film is a pure function of time (`src/film/Film.tsx` takes `t` in
seconds), so the MP4 is produced frame-exactly rather than screen-recorded:

1. `scripts/render-video.ts` renders the SVG at `t = frame / 60` for every
   frame and rasterizes it to PNG at 1920×1080 (resvg + the Inter font).
2. `scripts/make-audio.py` synthesizes the WebAudio cues from
   `src/film/audio.ts` into a WAV (Python standard library only).
3. `scripts/render-video.sh` encodes both with ffmpeg (H.264, CRF 16,
   faststart) into the MP4.

```bash
npm install
npm run render:video        # or: bash scripts/render-video.sh output.mp4
```

Needs Python 3 and ffmpeg — install ffmpeg directly, or
`pip install imageio-ffmpeg` (the script auto-detects it).
Set `FPS=30` to render at 30 fps instead of 60.

## Project layout

```
minimalist-investigative-motion-graphics.mp4   ← the finished video
src/film/Film.tsx        scene graph + dust particles (18.65 s master fade)
src/film/scenesA.tsx     scenes 1–3: page, discovery, tier list
src/film/scenesB.tsx     scenes 4–7: contenders, tiers, crown reveal
src/film/parts.tsx       shared SVG primitives (paths, dots, text)
src/film/anim.ts         easing + geometry helpers, DURATION = 18.65
src/film/audio.ts        WebAudio cue synthesis (browser playback)
src/App.tsx              player chrome (play/seek/sound, ?t= deep link)
scripts/                 MP4 rendering pipeline (see above)
```
