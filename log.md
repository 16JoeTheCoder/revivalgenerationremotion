# Log

## 2026-12-04
- Checks passed: Node 24.14, ffmpeg 9.1, Remotion 4.0.548, stable-ts 2.19.1, Demucs 4.1.0, torch 2.15 CPU. No NVIDIA GPU.
- Noted: timing notes file is named `timings.txt.txt`.
- Demucs separation done (about 3.5 min).
- large-v3 download dropped once (WinError 10053); resumed, SHA-256 OK.
- Fixed own bug: chorus 1 counted as 11 lines (is 10).
- Found five unlisted "Let the people praise" lines; added and re-aligned. 291 words, 36 flagged.
- Added `src/lyric/{Video,scenes,StyleFrames}.tsx`, `scripts/{align,energy}.py`. Lint passes; check frames reviewed.
- First draft render failed (non-integer height from rounded scale); rerun with exact 2/3 succeeded: `out/revival-draft-v1.mp4`.
- Added lyric timing editor `scripts/sync/` (launch config `sync`; or `node scripts/sync/server.mjs`). Saves to `src/words.json`, backups in `out/sync/backups/`.
