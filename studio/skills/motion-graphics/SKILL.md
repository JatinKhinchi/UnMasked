---
name: motion-graphics
description: Remotion, Three.js, GSAP, d3-geo, deck.gl and Blender helpers for maps, charts, 3D and procedural sets.
---
# Motion graphics
- Read studio/vendor skills first if cloned (remotion-dev/skills, CloudAI-X/threejs-skills; commits in tools.lock.md).
- Remotion: drive GSAP by seeking a paused timeline from useCurrentFrame(); 3D via ThreeCanvas from @remotion/three (same version as remotion). Smoke test: studio/node/src/Smoke.tsx.
- Maps: d3-geo + topojson world-atlas (tested). deck.gl is constructed only, test WebGL before relying on it.
- Blender: bpy in studio/.venv-blender; example studio/tests/blender_city_growth.py (Principled BSDF, Standard view transform).
- Render flags: see AGENTS.md environment notes.
- Manim (studio/.venv-manim, tested): timelines, diagrams, maths and explainers. Example studio/tests/manim_timeline.py. Render `manim -qh` for 1080p, then composite or concat with FFmpeg. Space labels so they do not overlap.
