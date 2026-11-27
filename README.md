# Portfolio Game

An interactive portfolio experience — navigate a particle field, discover projects, find the easter egg.

## Live Demo
https://gaushik2008.github.io/Portfolio-game/

## Run Locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Features
- Interactive particle background (mouse-reactive)
- Project cards with hover/tap to open GitHub
- Konami code easter egg (↑↑↓↓←→←→BA)
- Responsive, no build step, single HTML file
- Respects `prefers-reduced-motion`

## Tech
- Vanilla HTML/CSS/JS
- Canvas 2D API for particles
- Google Fonts: Space Mono + Inter

## Deploy to GitHub Pages
1. Settings → Pages → Source: "Deploy from a branch"
2. Branch: `main` / `/ (root)`
3. Save → live at `https://gaushik2008.github.io/Portfolio-game/`
