# UnMasked – FULL video (28 min) in one GitHub run

Repo layout after you copy this ZIP into the repo root (keep folders):
- `audio/`  S_1_1.mp3, S_2.mp3, S_3.mp3   (already in your repo)
- `script/script_hi.txt`   <- YOU ADD: the full ORIGINAL Hindi script (UTF-8). Used for timing only.
- `script/story_en.txt`    English captions + shot theme per sentence (from your original script)
- `pipeline/`              engine, approved opening (0-97.75 s, hand-built), new generic scenes, timeline builder, renderer, audio
- `.github/workflows/render-full.yml`

Run: Actions -> **render-full** -> Run workflow (20 machines). Result: Release `full-run<N>` with `UnMasked_Full.mp4` (link in run summary).

Pipeline: plan (align script to audio pauses, plan shots -> timeline.json) -> 20 render machines -> audio (voice + SFX + original BGM) -> merge + publish.

Notes
- 0-97.75 s is the approved hand-built sequence; after that every sentence gets shots from a theme library (reused scenes + new cell / interrogation / date-card scenes).
- Test status: timeline builder, renderer (frames) and audio scripts were run locally on a partial script; the full 28-min run and the workflow YAML itself have not run on GitHub yet.
- Warnings in the plan job like "no script sentence found for key" mean a caption line in story_en.txt could not be matched to the script; that sentence just gets no caption.
