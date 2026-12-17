#!/usr/bin/env bash
# Render the film to an MP4: PNG frames (scripts/render-video.ts) + the
# recreated synthesized audio (scripts/make-audio.py), encoded with ffmpeg.
#
# Usage:  bash scripts/render-video.sh [output.mp4]   (FPS env var, default 60)
# Needs:  npm deps installed, python3, and ffmpeg (on PATH, or via
#         `pip install imageio-ffmpeg` which the script auto-detects).
set -euo pipefail
cd "$(dirname "$0")/.."

OUTPUT="${1:-minimalist-investigative-motion-graphics.mp4}"
FPS="${FPS:-60}"
FRAMES_DIR=".render-frames"

FFMPEG="$(command -v ffmpeg || true)"
if [ -z "$FFMPEG" ]; then
  FFMPEG="$(python3 -c 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())' 2>/dev/null || true)"
fi
if [ -z "$FFMPEG" ]; then
  echo "error: ffmpeg not found. Install ffmpeg, or run: pip install imageio-ffmpeg" >&2
  exit 1
fi

mkdir -p "$FRAMES_DIR"
echo "== Rendering frames at ${FPS}fps =="
# Render in chunks of 100 frames: each chunk is a fresh process, which
# keeps memory flat (the SVG rasterizer accumulates native memory if it
# renders thousands of frames in one process) and lets a rerun resume
# from frames that already exist on disk.
TOTAL_FRAMES="$(python3 -c "print(round(18.65 * float('$FPS')))")"
CHUNK=100
for ((start = 0; start < TOTAL_FRAMES; start += CHUNK)); do
  echo "-- frames $start..$((start + CHUNK)) of $TOTAL_FRAMES --"
  npx tsx scripts/render-video.ts --fps "$FPS" --out-dir "$FRAMES_DIR" \
    --from "$start" --to "$((start + CHUNK))"
done

echo "== Synthesizing audio =="
python3 scripts/make-audio.py "$FRAMES_DIR/audio.wav"

echo "== Encoding $OUTPUT =="
"$FFMPEG" -y \
  -framerate "$FPS" -start_number 0 -i "$FRAMES_DIR/frame-%06d.png" \
  -i "$FRAMES_DIR/audio.wav" \
  -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 16 -preset medium \
  -c:a aac -b:a 160k -ar 44100 \
  -metadata title="The Records, the Numbers — Documentary Sequence" \
  -movflags +faststart \
  -shortest "$OUTPUT"

echo "== Done: $OUTPUT =="
ls -lh "$OUTPUT"
"$FFMPEG" -i "$OUTPUT" 2>&1 | grep -E "Duration|Stream" || true
