# AWAKENING / 07
A ten-second, three-shot original sci-fi film prototype made with Three.js WebGL, SwiftShader CPU rendering, CC0 SciFiHelmet and Poly Haven Metal Plate 02, original scene geometry, lighting, animation and procedural non-musical mechanical sound effects. No generative model. See assets/CREDITS.txt. The source is editable as JavaScript scene code.
Run with Node, npm, Chrome, Python + Pillow and ffmpeg:
python3 assets.py
npm install --no-audit --no-fund three@0.180.0 playwright@1.55.0
node render.mjs preview
node render.mjs full
python3 audio.py
ffmpeg -framerate 30 -i frames/frame_%04d.png -i sound.wav -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -t 10 -movflags +faststart Awakening.mp4
