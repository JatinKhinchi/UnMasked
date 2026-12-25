---
name: script-to-shotplan
description: Turn a script and voiceover into word-timed transcript and a timecoded shot plan. Use before building any video.
---
# Script to shot plan
1. `python studio/align/word_align.py transcribe VO.wav words.json --lang hi --model small` (run on a GitHub runner; weights are not downloadable in the sandbox).
2. `map words.json script.txt sentences.json`; fix every UNMATCHED sentence and report mismatches, never rewrite the script.
3. `skeleton sentences.json shotplan.json`; fill each beat: said, visible, action_start (second the action begins), camera, sound, new_view.
4. Rules: show events when narrated; develop a scene while the same thought continues; cut only when the story needs a new view; check names, dates and quotes against the script.
5. Every beat needs a distinct visual; list them to feed the zero-repeat gate.
