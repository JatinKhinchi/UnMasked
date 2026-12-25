# Tool lock — tested 2026-12-25 (sandbox: Linux, 2 CPU, Node 22.23.5, Python 3.13, FFmpeg 6.1.1)

Status meaning: PASS = real functional test run and output inspected. PARTIAL = imported/constructed only. NOT TESTED = installed or cloned only. Installing is never counted as a pass.

| Tool | Version / commit | Status | Test / note |
|---|---|---|---|
| Remotion + @remotion/cli/renderer | 4.0.551 | PASS | 60-frame render, 1280x720 and 720x1280, frame inspected. Needs `--browser-executable <chrome> --gl=swangle --concurrency=2` in this sandbox. License: free for individuals / teams up to 3; larger companies need a paid license. |
| @remotion/three, three, @react-three/fiber, drei, postprocessing | 4.0.551 (same as Remotion), 0.188.0, 9.8.2, 10.7.9, 6.39.6 / r3f-pp 3.2.2 | PASS (three+fiber); drei/postprocessing installed only | rotating mesh rendered inside Remotion |
| GSAP | 3.15.1 | PASS | paused timeline seeked from Remotion frame clock |
| d3-geo, topojson-client, world-atlas | 3.1.2 / 3.1.0 / 2.0.2 | PASS | world map drawn in the Remotion test |
| deck.gl core+layers | 9.4.3 | PARTIAL | ArcLayer constructed in Node; no WebGL render test |
| Blender Python (bpy) | 5.3.1 | PASS | procedural settlement growing over frames, 3 stills inspected (Cycles CPU) |
| FFmpeg | 6.1.1 | PASS | used everywhere |
| faster-whisper | 1.2.1 (ctranslate2 4.9.5) | PASS (runs) / PARTIAL (Hindi accuracy) | Ran on a GitHub runner (HuggingFace is blocked in the sandbox). 60 s of IC-814 VO, model `small`: 143 words, 14 of 20 sentences matched, 6 flagged UNMATCHED (numbers/dates, long words with wrong spans such as one word covering 0.44-5.28 s). Use `medium`/`large-v3` for production and always check flagged sentences by ear. Result files: studio/tests/whisper_result/ |
| auto-editor | 31.13.0 | PASS | silence/loud chunk timeline on 60 s of VO |
| MediaPipe | 1.5.0 | PARTIAL | import only; model files need a download |
| yt-dlp | 2026.12.12 | PARTIAL | import/version only. Use only on media the user owns or is authorised to use. |
| HyperFrames (heygen-com/hyperframes) | clone 7c09b18, Apache-2.0 | NOT TESTED | needs Node >=22.19 + FFmpeg |
| video-use (browser-use/video-use) | clone 43cfc56, MIT | NOT TESTED | needs a paid ElevenLabs Scribe key; optional |
| ClipsAI | clone 8e73c8a, MIT | NOT TESTED | heavy (whisperx/torch); clone only |
| Remotion agent skills | clone 2d81424 | reference | read before Remotion work |
| threejs-skills (CloudAI-X) | clone 9dd1234, MIT | reference | read before Three.js work |

Re-create: `cd studio/node && npm ci`; `python -m venv studio/.venv && pip install faster-whisper==1.2.1 auto-editor==31.13.0 mediapipe==1.5.0 yt-dlp numpy pillow opencv-python-headless`; `pip install bpy==5.3.1` in `.venv-blender`; vendor clones: `git clone --depth 1` of the repos above, then checkout the commit.

| QC script studio/qc/qc_video.py | - | PASS | full 19-min IC-814 MP4: specs, 34617 frames, 0 decode errors, no frozen segments >4 s (run in background, takes several minutes) |
| Manim Community | 0.22.1 (venv studio/.venv-manim) | PASS | Timeline clip rendered (854x480 low-quality test, 6 animations, frame inspected; labels overlapped in my test layout, so space labels in real use). Needs system libs: `apt-get install libpango1.0-dev libcairo2-dev pkg-config` and latex for MathTex. Use `-qh` for 1080p. |
