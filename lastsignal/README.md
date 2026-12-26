# Last Signal / Последний сигнал
Twelve-second original sci-fi film test. Native 1920x1080, 30 fps, 360 frames; four distinct camera shots, textured skinned astronaut, alarm/ballistic debris, a closing pressure door, contact with a radio console, rescue craft reveal. Not generative video or slideshow. Original procedural Foley; no music or AI voice.
## Edit and render
Use Node 22+, Python 3, FFmpeg and Chrome/Chromium with WebGL2. From this directory:
```sh
npm ci
python3 assets.py  # optional, original assets packed
CHROME=/path/to/chrome node render.mjs preview
CHROME=/path/to/chrome node render.mjs full 0 360
python3 -m pip install numpy pillow
python3 audio.py
ffmpeg -framerate 30 -i frames/frame_%04d.png -i sound.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 12 Last_Signal.mp4
python3 qa.py
```
scene.mjs defines all geometry, lighting, animation, camera cuts and post processing at deterministic frame indices. GLB character contains the original skin and four animations; locomotion is adapted by changing clip timing/stride, root travel and secondary pose. Effects use analytic ballistic paths and approximate bounce, not a full rigid-body simulation. Ship, station, star field, planet shader and Foley are original. See assets/CREDITS.txt and assets/download_report.json for the CC0 source assets. Source package contains geometry definitions, GLB and textures; the workflow distributes frame chunks on ordinary public CPU runners. No proprietary models or external GPU services.
