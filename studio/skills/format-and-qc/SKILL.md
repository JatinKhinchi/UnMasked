---
name: format-and-qc
description: Compose 16:9 and 9:16 separately, benchmark before promising 4K/60, and QC the encoded video.
---
# Format and QC
- 16:9 (1920x1080) and 9:16 (1080x1920) are composed separately, never cropped from each other.
- Benchmark a short render before promising 4K or 60 fps.
- `python studio/qc/qc_video.py VIDEO --duration SEC --cuts t1,t2 --out DIR`: stream specs, frame count, decode errors, freeze, black, loudness/peaks, cut-pair frames, contact sheet. Run it in the background on long files.
- Then look at frames around every cut and inside shots; automated checks do not judge storytelling or relevance.
- Run the zero-repeat gate (ic814/gate_ic.py, verify_ic.py) for repeated or looped scenes.
- Verify the delivered file/link downloads and report resolution, fps, duration, limits.
- Software GL (swangle) in this sandbox: render Remotion with `--concurrency=1`. With 2, about 1 frame in 6 came out broken into repeated tiles while the other checks still passed. Always run `python studio/qc/tile_check.py VIDEO` and look at any range it reports (the final fade can be a false alarm).
