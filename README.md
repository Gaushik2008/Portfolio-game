# Gaushik's World — a Minecraft-style walk-through portfolio

Walk through a block world and explore the portfolio: six walk-in halls (About, Skills, Projects, Courses, Hackathons, Contact) along the road.
Look at a framed card to see it up close, press E to hold it, talk to each hall's docent for a window.

## Run locally
    python3 -m http.server 8000   # open http://localhost:8000

## Controls
WASD walk, mouse look, Space jump, Shift sprint, E/click interact, 1-7 teleport (Start + six halls), 8/9/0 resume/GitHub/LinkedIn, F fly, M mute, Esc menu. Phones: left thumb move, drag right to look, tap the hand to interact.

## Files
- js/data.js: all portfolio content (edit this)
- js/world.js: procedural textures, hall layout and village
- js/cards.js: high-resolution picture cards shown in the frames
- js/render.js: WebGL2 voxel meshing and drawing
- js/game.js: physics, input, quests, UI

Add assets/resume.pdf and assets/certs/{python,ibm,java,git}.{jpg,pdf} for the links and certificate previews.
Deploy: GitHub Pages from main / root.

## Adding content
Edit `js/data.js`. Each hall grows automatically: every entry in `projects`, `certs` (Courses) and `hackathons` gets its own frame; Projects also get a pedestal you can pick up. Frames are drawn at 1536x1086 with mipmaps and anisotropic filtering, so they stay sharp. Put your certificate scans in `assets/certs/` (a generated card shows until the image loads) and your photo at `assets/photo.jpg`.
