# Orbit Garden

A small browser game about growing a tiny orbital garden while dodging drifting debris.

Move your seed ship, collect light, plant orbiting blooms, and keep the garden alive as the field gets faster.

## Features

- Single-file playable game loop with Canvas
- Keyboard controls and touch-friendly buttons
- Score, streak, health, and difficulty scaling
- No build step and no dependencies
- Clean code split across `index.html`, `src/styles.css`, and `src/game.js`

## Play Locally

```bash
python3 -m http.server 4174
open http://localhost:4174
```

Controls:

- Arrow keys or WASD to move
- Space to plant a bloom when you have enough light
- R to restart

## Design Notes

Orbit Garden is designed as a portfolio project: quick to understand, visual in the first second, and easy to extend with new hazards, power-ups, or levels.

## License

MIT
