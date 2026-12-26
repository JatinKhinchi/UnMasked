# AGENTS.md — UnMasked video studio

Channel: UnMasked (YouTube). Owner chats in Hinglish. Do the whole job yourself; he does not want to do steps.

## Hard rules (owner's standing rules)
1. Two words are banned everywhere he can see (chat, scripts, captions, files): the adjective for "no light" and the adjective for "film-like". Use "reusable video system", "moody", "low-key" instead.
2. Script + voiceover drive the visuals. What is said must be what is on screen at that moment.
3. Every scene brand new. No repeated or looped scene anywhere. Run the zero-repeat gate before release.
4. Characters and things must look like they do in reality (check references); characters clearly different from each other.
5. Never claim a tool/integration works unless a real test ran. Record status in `studio/tools.lock.md`.
6. Never replace, speed up or cut the supplied voiceover. Report script/audio mismatches instead of hiding them.
7. Defaults per video (override when the user says so): 1920x1080, 30 fps, H.264 + AAC, English single-line captions, low-volume BGM + tagged SFX. Older Hindi/no-BGM prompt is a per-video option.

## Layout (existing files are preserved)
- `ic814/` — finished IC-814 pipeline (paper-cut renderer, scene builders, gate, audio, GitHub Actions). Reuse as the template for new documentaries.
- `pipeline/`, `align/`, `script/`, `audio/` — earlier UnMasked pipeline.
- `studio/` — reusable system: `node/` (Remotion, Three, GSAP, d3-geo), `align/word_align.py`, `qc/qc_video.py`, `skills/*/SKILL.md`, `tools.lock.md`, `tests/`.
- Workflows in `.github/workflows/` (heavy renders run in 20 parallel shards, then audio, merge, release).

## Workflow for a new video
1. Confirm script, VO, references, duration/format. Ask only if essential material is missing.
2. Word timestamps -> sentence map -> timecoded shot plan (`skills/script-to-shotplan`).
3. Art direction: choose technique, render test frames, get them judged before the full render (`skills/art-direction`).
4. Build scenes; motion graphics/maps/3D via `skills/motion-graphics`.
5. Render, mix, merge. 16:9 and 9:16 are composed separately.
6. QC encoded file (`skills/format-and-qc`). Inspect frames at every cut and inside shots. Gate for repeats.
7. Deliver a playable MP4 (GitHub release link in repo `JatinKhinchi/UnMasked`), verify the link, report resolution/fps/limits honestly.

## Environment notes
- Sandbox blocks huggingface.co: run Whisper in GitHub Actions.
- Bash tool times out at 2 min: background heavy jobs (nohup + log).
- Remotion here: `--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --gl=swangle --concurrency=1` (2 produced broken tiled frames; check with studio/qc/tile_check.py); output paths are relative to `studio/node`.
- Push: `git fetch; git rebase origin/main; git -c push.negotiate=true push origin HEAD:main`. Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and the session link. YAML with `${{ }}` must use block style.
- Remove `timeline*.json` and `__pycache__` before committing.
