# Gaushik's World — a Minecraft-style walk-through portfolio

Walk through a block world and explore the portfolio: About, Skills, Projects, Certificates, Contact.
Talk to villagers and read signs (E / click) to open Minecraft-style windows.

## Run locally
    python3 -m http.server 8000   # open http://localhost:8000

## Controls
WASD walk, mouse look, Space jump, Shift sprint, E/click interact, 1-6 teleport, 7/8/9 resume/GitHub/LinkedIn, F fly, M mute, Esc menu. Phones: left thumb move, drag right to look, tap the hand to interact.

## Files
- js/data.js: all portfolio content (edit this)
- js/world.js: procedural textures and village layout
- js/render.js: WebGL2 voxel meshing and drawing
- js/game.js: physics, input, quests, UI

Add assets/resume.pdf and assets/certs/{python,ibm,java,git}.{jpg,pdf} for the links and certificate previews.
Deploy: GitHub Pages from main / root.
