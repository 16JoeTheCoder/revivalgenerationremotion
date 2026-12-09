"""Per-frame loudness and kick envelope of the backing stem -> src/energy.json."""
import json, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FPS, SR = 30, 12000

def envelope(source, filters):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / source), "-af", filters,
                          "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    hop = SR // FPS
    return np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])

def smooth(x, up, down):
    out, v = [], 0.0
    for s in x:
        v += (s - v) * (up if s > v else down)
        out.append(v)
    return np.array(out)

def norm(x):
    return [round(float(v), 3) for v in np.clip(x / np.percentile(x, 98), 0, 1)]

loud = smooth(envelope("public/song.mp3", "anull"), 0.08, 0.04)
low = envelope("out/stems/htdemucs/song/no_vocals.wav", "lowpass=f=120")
kick = smooth(np.maximum(low - smooth(low, 0.1, 0.1), 0), 0.7, 0.14)
(ROOT / "src" / "energy.json").write_text(json.dumps({"loud": norm(loud), "kick": norm(kick)}))
