# Decisions

## Audio and lyrics
- The opening "Let the dry bones" stanza in `lyrics.txt` is not sung (vocals silent until 16 s): dropped.
- The audio sings "Let the people praise" before all six late "dry bones" stanzas; `lyrics.txt` has it once. The five extra lines are inserted by `scripts/align.py`. `lyrics.txt` is unchanged. **Josef to confirm.**
- Demucs `htdemucs`; stems in `out/stems/`.
- stable-ts `large-v3`, CPU, aligned in nine windows (a first four-window pass drifted around the missing lines; checked against a free transcription).
- Timing file: `src/words.json`, one word per row, seconds. `align.py --force` overwrites hand edits. Hand edit: "Let" at 3:44.2.
- Flagged words: `timing-check.md`.

## Design (draft v1)
- Direction: Dawn (chosen for the draft; final style still open). Arc: night to sunrise to glory to calm dawn.
- Sections: night intro with title; first light over hills (verse 1); turning globe with arcs (nations); sunrise burst (chorus 1, chorus 2 adds aurora); violet light from above (verse 2); cracked ground waking, brighter on each of 6 repeats (dry bones); glory (chorus 3); calm dawn outro with title.
- Type changes per section: Segoe UI, Bahnschrift, condensed caps, Georgia italic.
- Words: dim at 50% before sung; accent colour, glow and 1.07 scale while sung; white after. Transform only, nothing shifts.
- Next line previewed small at the bottom.
- Motion: slow camera push, kick-driven pulse (`src/energy.json`), one soft shockwave on big section entries. No strobing, no full-screen flashes.
- New work lives in `src/lyric/`; `MyComp` untouched. Composition ID: `RevivalLyrics`.
- Draft renders at 1280x720. Final for the big screen renders at 1920x1080.

## Timing fixes
- Fix by ear in the sync editor rather than re-running stable-ts. Do not run `align.py --force` after hand edits.
