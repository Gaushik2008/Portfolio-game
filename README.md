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

## Adding projects and certificates
Edit `js/data.js`. Every entry in `projects` and `certs` gets its own pedestal in the **Project hall** (west of the road) or **Certificate hall** (east of the road). The halls grow automatically (about 20 items each fit in the world). Walk up, press `E` to pick an item up and hold it, `E` again to inspect it, `Q` to put it away. Optional `block` picks the block shown on the pedestal.

## Island layout
The map is a small open world: rolling hills, lakes, a mountain wall around the edge and winding trails that lead to each building. Trails and building plots stay flat; everything else is generated from noise. Certificates hang in frames on the Certificate hall walls (a generated certificate is shown until your real `assets/certs/*.jpg` loads); click a frame to hold it up and read it, no window needed.
