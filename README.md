# unmasked-renderer

20-way parallel renderer for the animated Hindi history videos (code-drawn 2D/2.5D animation).

## How it works
1. Put the narration MP3s in `audio/` (`S_1_1.mp3`, `S_2.mp3`, `S_3.mp3`).
2. Open **Actions -> Render video -> Run workflow**, choose the part (`p1`, `p2`, `p3`).
3. 20 GitHub runners each render 1/20th of the frames. A final job joins the pieces, mixes
   narration + SFX + low-volume original BGM, and publishes `final.mp4` as a **Release**.
4. Download the MP4 from the repo's **Releases** page.

Status: scaffolding only. Render engine and shot lists are added part by part.
