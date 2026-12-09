"""Align lyrics.txt to the Demucs vocal stem. Writes src/words.json (hand-editable).
Run with the stable-ts pipx Python. Refuses to overwrite edits unless --force."""
import json, sys
from pathlib import Path
import stable_whisper
import whisper

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "words.json"
SR = 16000
if OUT.exists() and "--force" not in sys.argv:
    sys.exit(f"{OUT} exists; pass --force to overwrite hand edits")

text = (ROOT / "lyrics.txt").read_text(encoding="utf-8-sig")
lines = [l.strip() for l in text.splitlines() if l.strip()]
# The opening stanza in lyrics.txt is not sung: the vocal stem is silent until 16 s.
assert lines[0].startswith("Let the dry bones")
lines = lines[3:]
assert len(lines) == 62 and lines[18] == "We come together"
# The audio sings "Let the people praise" before EVERY late "dry bones" stanza (6x);
# lyrics.txt has it once. Insert the missing five.
PRAISE = "Let the people praise"
full = []
for n, l in enumerate(lines):
    if n >= 33 and l.startswith("Let the dry bones") and full[-1] != PRAISE:
        full.append(PRAISE)
    full.append(l)
lines = full
assert len(lines) == 67 and lines.count(PRAISE) == 6

# (window start, window end, line count); edges sit in measured vocal silences.
WINDOWS = [(15.5, 31.0, 4), (37.0, 53.0, 4), (54.3, 86.8, 10), (87.3, 135.4, 15),
           (135.4, 149.5, 4), (149.5, 164.4, 4), (164.5, 178.0, 4), (178.1, 192.4, 4),
           (192.4, 220.9, 10), (220.9, 235.6, 4), (235.8, 253.0, None)]

audio = whisper.load_audio(str(ROOT / "out/stems/htdemucs/song/vocals.wav"))
model = stable_whisper.load_model("large-v3", device="cpu")
out, i = [], 0
for t0, t1, n in WINDOWS:
    chunk = lines[i : i + n] if n else lines[i:]
    i += len(chunk)
    r = model.align(audio[int(t0 * SR) : int(t1 * SR)], "\n".join(chunk),
                    language="en", original_split=True)
    segs = r.to_dict()["segments"]
    assert len(segs) == len(chunk), f"{len(segs)} segments for {len(chunk)} lines"
    for line, s in zip(chunk, segs):
        words = [{"w": w["word"].strip(), "start": round(w["start"] + t0, 2),
                  "end": round(w["end"] + t0, 2), "p": round(w["probability"], 2),
                  **({"check": True} if w["probability"] < 0.4 or w["end"] - w["start"] < 0.08
                     or w["end"] - w["start"] > 2.5 else {})}
                 for w in s["words"]]
        out.append({"text": line, "words": words})
        print(f"{words[0]['start']:7.2f} {line}\n        " + " ".join(
            f"{w['w']}[{w['start']}-{w['end']} {w['p']}]" for w in words), flush=True)
    print(f"--- window {t0}-{t1} done", flush=True)

# One word per row so timings are easy to hand-edit.
rows = []
for n, l in enumerate(out, 1):
    ws = ",\n".join("    " + json.dumps(w, ensure_ascii=False) for w in l["words"])
    rows.append(f'  {{"line": {n}, "text": {json.dumps(l["text"], ensure_ascii=False)}, "words": [\n{ws}\n  ]}}')
OUT.write_text("[\n" + ",\n".join(rows) + "\n]\n", encoding="utf-8")
print("wrote", OUT)
